<?php

use App\Models\CvReference;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->user = Sanctum::actingAs(User::factory()->create());
});

function referenceData(array $overrides = []): array
{
    return [
        'full_name' => 'Carlos Gómez',
        'type' => 'professional',
        'company' => 'Acme S.A.S.',
        'position' => 'Engineering Manager',
        'phone' => '+57 300 765 4321',
        'email' => 'carlos@example.com',
        ...$overrides,
    ];
}

// index

test('a user can list their references, professional ones first and then by name', function () {
    CvReference::factory()->for($this->user)->personal()->create(['full_name' => 'Ana']);
    CvReference::factory()->for($this->user)->create(['full_name' => 'Zoe']);
    CvReference::factory()->for($this->user)->create(['full_name' => 'Bruno']);
    CvReference::factory()->create();

    $this->getJson(route('v1.me.references.index'))
        ->assertOk()
        ->assertJsonCount(3, 'data')
        ->assertJsonPath('data.0.full_name', 'Bruno')
        ->assertJsonPath('data.1.full_name', 'Zoe')
        ->assertJsonPath('data.2.full_name', 'Ana');
});

// store

test('a user can add a professional reference', function () {
    $this->postJson(route('v1.me.references.store'), referenceData())
        ->assertCreated()
        ->assertJsonPath('data.full_name', 'Carlos Gómez')
        ->assertJsonPath('data.type', 'professional')
        ->assertJsonPath('data.company', 'Acme S.A.S.');

    expect($this->user->cvReferences()->count())->toBe(1);
});

test('a personal reference does not need company, position or email', function () {
    $data = referenceData(['type' => 'personal']);
    unset($data['company'], $data['position'], $data['email']);

    $this->postJson(route('v1.me.references.store'), $data)
        ->assertCreated()
        ->assertJsonPath('data.type', 'personal')
        ->assertJsonPath('data.company', null)
        ->assertJsonPath('data.position', null)
        ->assertJsonPath('data.email', null);
});

test('the reference email is saved trimmed and in lowercase', function () {
    $this->postJson(route('v1.me.references.store'), referenceData(['email' => '  Carlos@Example.COM ']))
        ->assertCreated()
        ->assertJsonPath('data.email', 'carlos@example.com');
});

test('a new reference always belongs to the authenticated user', function () {
    $otherUser = User::factory()->create();

    $this->postJson(route('v1.me.references.store'), referenceData(['user_id' => $otherUser->id]))
        ->assertCreated();

    expect($otherUser->cvReferences()->count())->toBe(0);
});

test('reference input is validated', function (array $input, string $field) {
    $this->postJson(route('v1.me.references.store'), referenceData($input))
        ->assertUnprocessable()
        ->assertJsonValidationErrors($field);

    expect(CvReference::count())->toBe(0);
})->with([
    'missing full name' => [['full_name' => null], 'full_name'],
    'full name too long' => [['full_name' => str_repeat('a', 151)], 'full_name'],
    'missing type' => [['type' => null], 'type'],
    'unknown type' => [['type' => 'family'], 'type'],
    'professional without company' => [['company' => null], 'company'],
    'professional without position' => [['position' => null], 'position'],
    'company too long' => [['company' => str_repeat('a', 151)], 'company'],
    'missing phone' => [['phone' => null], 'phone'],
    'phone with letters' => [['phone' => 'call me'], 'phone'],
    'invalid email' => [['email' => 'not-an-email'], 'email'],
]);

// show

test('a user can see one of their references', function () {
    $reference = CvReference::factory()->for($this->user)->create();

    $this->getJson(route('v1.me.references.show', $reference))
        ->assertOk()
        ->assertJsonPath('data.id', $reference->id);
});

test('a user cannot see a reference of another user', function () {
    $reference = CvReference::factory()->create();

    $this->getJson(route('v1.me.references.show', $reference))->assertNotFound();
});

// update

test('a user can update one of their references', function () {
    $reference = CvReference::factory()->for($this->user)->create();

    $this->putJson(route('v1.me.references.update', $reference), referenceData(['full_name' => 'Laura Ruiz']))
        ->assertOk()
        ->assertJsonPath('data.full_name', 'Laura Ruiz');

    expect($reference->fresh()->full_name)->toBe('Laura Ruiz');
});

test('changing a reference to personal clears the omitted fields', function () {
    $reference = CvReference::factory()->for($this->user)->create(['email' => 'old@example.com']);

    $this->putJson(route('v1.me.references.update', $reference), [
        'full_name' => 'Carlos Gómez',
        'type' => 'personal',
        'phone' => '3001234567',
    ])
        ->assertOk()
        ->assertJsonPath('data.company', null)
        ->assertJsonPath('data.position', null)
        ->assertJsonPath('data.email', null);
});

test('an updated reference is validated', function () {
    $reference = CvReference::factory()->for($this->user)->create(['full_name' => 'Original']);

    $this->putJson(route('v1.me.references.update', $reference), referenceData(['full_name' => null]))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('full_name');

    expect($reference->fresh()->full_name)->toBe('Original');
});

test('a user cannot update a reference of another user', function () {
    $reference = CvReference::factory()->create(['full_name' => 'Original']);

    $this->putJson(route('v1.me.references.update', $reference), referenceData())
        ->assertNotFound();

    expect($reference->fresh()->full_name)->toBe('Original');
});

test('updating a reference of another user responds 404 even with invalid data', function () {
    $reference = CvReference::factory()->create();

    $this->putJson(route('v1.me.references.update', $reference), [])
        ->assertNotFound();
});

// destroy

test('a user can delete one of their references', function () {
    $reference = CvReference::factory()->for($this->user)->create();

    $this->deleteJson(route('v1.me.references.destroy', $reference))->assertNoContent();

    $this->assertModelMissing($reference);
});

test('a user cannot delete a reference of another user', function () {
    $reference = CvReference::factory()->create();

    $this->deleteJson(route('v1.me.references.destroy', $reference))->assertNotFound();

    $this->assertModelExists($reference);
});

// authentication

test('a guest cannot access references', function () {
    $this->app['auth']->forgetGuards();
    $reference = CvReference::factory()->create();

    $this->getJson(route('v1.me.references.index'))->assertUnauthorized();
    $this->postJson(route('v1.me.references.store'), referenceData())->assertUnauthorized();
    $this->getJson(route('v1.me.references.show', $reference))->assertUnauthorized();
    $this->putJson(route('v1.me.references.update', $reference), referenceData())->assertUnauthorized();
    $this->deleteJson(route('v1.me.references.destroy', $reference))->assertUnauthorized();
});
