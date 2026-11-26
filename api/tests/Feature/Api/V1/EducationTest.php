<?php

use App\Models\Education;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->user = Sanctum::actingAs(User::factory()->create());
});

function educationData(array $overrides = []): array
{
    return [
        'institution' => 'Universidad de Antioquia',
        'title' => 'Systems Engineering',
        'level' => 'undergraduate',
        'start_date' => '2015-02-01',
        'is_current' => false,
        'end_date' => '2020-06-30',
        'description' => 'Thesis on distributed systems.',
        ...$overrides,
    ];
}

// index

test('a user can list their education, current studies first', function () {
    Education::factory()->for($this->user)->create(['start_date' => '2010-01-01']);
    Education::factory()->for($this->user)->current()->create(['start_date' => '2022-01-01']);
    Education::factory()->for($this->user)->create(['start_date' => '2016-01-01']);
    Education::factory()->create();

    $this->getJson(route('v1.me.educations.index'))
        ->assertOk()
        ->assertJsonCount(3, 'data')
        ->assertJsonPath('data.0.is_current', true)
        ->assertJsonPath('data.1.start_date', '2016-01-01')
        ->assertJsonPath('data.2.start_date', '2010-01-01');
});

// store

test('a user can add education', function () {
    $this->postJson(route('v1.me.educations.store'), educationData())
        ->assertCreated()
        ->assertJsonPath('data.title', 'Systems Engineering')
        ->assertJsonPath('data.level', 'undergraduate')
        ->assertJsonPath('data.end_date', '2020-06-30');

    expect($this->user->educations()->count())->toBe(1);
});

test('a user can add current studies without an end date', function () {
    $data = educationData(['is_current' => true]);
    unset($data['end_date']);

    $this->postJson(route('v1.me.educations.store'), $data)
        ->assertCreated()
        ->assertJsonPath('data.is_current', true)
        ->assertJsonPath('data.end_date', null);
});

test('new education always belongs to the authenticated user', function () {
    $otherUser = User::factory()->create();

    $this->postJson(route('v1.me.educations.store'), educationData(['user_id' => $otherUser->id]))
        ->assertCreated();

    expect($otherUser->educations()->count())->toBe(0);
});

test('education input is validated', function (array $input, string $field) {
    $this->postJson(route('v1.me.educations.store'), educationData($input))
        ->assertUnprocessable()
        ->assertJsonValidationErrors($field);

    expect(Education::count())->toBe(0);
})->with([
    'missing institution' => [['institution' => null], 'institution'],
    'missing title' => [['title' => null], 'title'],
    'unknown level' => [['level' => 'kindergarten'], 'level'],
    'start date in the future' => [['start_date' => now()->addDay()->toDateString()], 'start_date'],
    'start date with wrong format' => [['start_date' => '01/02/2015'], 'start_date'],
    'missing is_current' => [['is_current' => null], 'is_current'],
    'finished without end date' => [['is_current' => false, 'end_date' => null], 'end_date'],
    'current with end date' => [['is_current' => true, 'end_date' => '2020-06-30'], 'end_date'],
    'end date before start date' => [['end_date' => '2014-12-31'], 'end_date'],
    'end date in the future' => [['end_date' => now()->addDay()->toDateString()], 'end_date'],
]);

// show

test('a user can see one of their education records', function () {
    $education = Education::factory()->for($this->user)->create();

    $this->getJson(route('v1.me.educations.show', $education))
        ->assertOk()
        ->assertJsonPath('data.id', $education->id);
});

test('a user cannot see education of another user', function () {
    $education = Education::factory()->create();

    $this->getJson(route('v1.me.educations.show', $education))->assertNotFound();
});

test('a missing education record responds 404', function () {
    $this->getJson(route('v1.me.educations.show', 999999))->assertNotFound();
});

// update

test('a user can update one of their education records', function () {
    $education = Education::factory()->for($this->user)->create();

    $this->putJson(route('v1.me.educations.update', $education), educationData(['title' => 'Software Engineering']))
        ->assertOk()
        ->assertJsonPath('data.title', 'Software Engineering');

    expect($education->fresh()->title)->toBe('Software Engineering');
});

test('a user cannot update education of another user', function () {
    $education = Education::factory()->create(['title' => 'Original']);

    $this->putJson(route('v1.me.educations.update', $education), educationData())
        ->assertNotFound();

    expect($education->fresh()->title)->toBe('Original');
});

test('updating education of another user responds 404 even with invalid data', function () {
    $education = Education::factory()->create();

    $this->putJson(route('v1.me.educations.update', $education), [])
        ->assertNotFound();
});

// destroy

test('a user can delete one of their education records', function () {
    $education = Education::factory()->for($this->user)->create();

    $this->deleteJson(route('v1.me.educations.destroy', $education))->assertNoContent();

    $this->assertModelMissing($education);
});

test('a user cannot delete education of another user', function () {
    $education = Education::factory()->create();

    $this->deleteJson(route('v1.me.educations.destroy', $education))->assertNotFound();

    $this->assertModelExists($education);
});

// authentication

test('a guest cannot access education', function () {
    $this->app['auth']->forgetGuards();
    $education = Education::factory()->create();

    $this->getJson(route('v1.me.educations.index'))->assertUnauthorized();
    $this->postJson(route('v1.me.educations.store'), educationData())->assertUnauthorized();
    $this->getJson(route('v1.me.educations.show', $education))->assertUnauthorized();
    $this->putJson(route('v1.me.educations.update', $education), educationData())->assertUnauthorized();
    $this->deleteJson(route('v1.me.educations.destroy', $education))->assertUnauthorized();
});
