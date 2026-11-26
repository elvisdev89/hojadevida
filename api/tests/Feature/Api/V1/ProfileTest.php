<?php

use App\Models\Profile;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->user = Sanctum::actingAs(User::factory()->create());
});

function profileData(array $overrides = []): array
{
    return [
        'first_name' => 'Ana',
        'last_name' => 'Pérez',
        'identification_type' => 'CC',
        'identification_number' => '1020304050',
        'birth_date' => '1995-04-20',
        'phone' => '+57 300 123 4567',
        'address' => 'Calle 10 # 20-30',
        'city' => 'Medellín',
        'summary' => 'Backend developer.',
        ...$overrides,
    ];
}

// GET /me/profile

test('the profile is null when the user has not filled it in', function () {
    $this->getJson(route('v1.me.profile.show'))
        ->assertOk()
        ->assertExactJson(['data' => null]);
});

test('a user can see their profile', function () {
    Profile::factory()->for($this->user)->create(profileData());

    $this->getJson(route('v1.me.profile.show'))
        ->assertOk()
        ->assertJsonPath('data.first_name', 'Ana')
        ->assertJsonPath('data.identification_type', 'CC')
        ->assertJsonPath('data.birth_date', '1995-04-20')
        ->assertJsonMissingPath('data.user_id');
});

test('a user never sees the profile of another user', function () {
    Profile::factory()->create();

    $this->getJson(route('v1.me.profile.show'))
        ->assertOk()
        ->assertExactJson(['data' => null]);
});

// PUT /me/profile

test('a user can create their profile', function () {
    $this->putJson(route('v1.me.profile.update'), profileData())
        ->assertCreated()
        ->assertJsonPath('data.first_name', 'Ana')
        ->assertJsonPath('data.city', 'Medellín');

    expect($this->user->profile)->not->toBeNull()
        ->and($this->user->profile->birth_date->toDateString())->toBe('1995-04-20');
});

test('a user can replace their profile', function () {
    Profile::factory()->for($this->user)->create();

    $this->putJson(route('v1.me.profile.update'), profileData(['first_name' => 'Luisa']))
        ->assertOk()
        ->assertJsonPath('data.first_name', 'Luisa');

    expect(Profile::count())->toBe(1);
});

test('omitted optional fields are cleared', function () {
    Profile::factory()->for($this->user)->create(['address' => 'Old address', 'summary' => 'Old summary']);

    $data = profileData();
    unset($data['address'], $data['summary']);

    $this->putJson(route('v1.me.profile.update'), $data)
        ->assertOk()
        ->assertJsonPath('data.address', null)
        ->assertJsonPath('data.summary', null);
});

test('the profile always belongs to the authenticated user', function () {
    $otherUser = User::factory()->create();

    $this->putJson(route('v1.me.profile.update'), profileData(['user_id' => $otherUser->id]))
        ->assertCreated();

    expect($otherUser->profile)->toBeNull()
        ->and($this->user->profile)->not->toBeNull();
});

test('the identification number is normalized', function () {
    $this->putJson(route('v1.me.profile.update'), profileData(['identification_number' => '1.020.304-050']))
        ->assertCreated()
        ->assertJsonPath('data.identification_number', '1020304050');
});

test('a document already used by another user is rejected', function () {
    Profile::factory()->create(['identification_type' => 'CC', 'identification_number' => '1020304050']);

    $this->putJson(route('v1.me.profile.update'), profileData(['identification_number' => '1.020.304.050']))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('identification_number');
});

test('the same number with a different document type is allowed', function () {
    Profile::factory()->create(['identification_type' => 'CC', 'identification_number' => '1020304050']);

    $this->putJson(route('v1.me.profile.update'), profileData(['identification_type' => 'PA']))
        ->assertCreated();
});

test('a user can keep their own document when updating', function () {
    Profile::factory()->for($this->user)->create(['identification_type' => 'CC', 'identification_number' => '1020304050']);

    $this->putJson(route('v1.me.profile.update'), profileData())
        ->assertOk();
});

test('the profile input is validated', function (array $input, string $field) {
    $this->putJson(route('v1.me.profile.update'), profileData($input))
        ->assertUnprocessable()
        ->assertJsonValidationErrors($field);

    expect(Profile::count())->toBe(0);
})->with([
    'missing first name' => [['first_name' => null], 'first_name'],
    'first name too long' => [['first_name' => str_repeat('a', 101)], 'first_name'],
    'missing last name' => [['last_name' => null], 'last_name'],
    'unknown document type' => [['identification_type' => 'XX'], 'identification_type'],
    'document with symbols' => [['identification_number' => '1020#304'], 'identification_number'],
    'missing birth date' => [['birth_date' => null], 'birth_date'],
    'birth date with wrong format' => [['birth_date' => '20/04/1995'], 'birth_date'],
    'birth date in the future' => [['birth_date' => now()->addDay()->toDateString()], 'birth_date'],
    'younger than 16' => [['birth_date' => now()->subYears(15)->toDateString()], 'birth_date'],
    'older than 100' => [['birth_date' => now()->subYears(101)->toDateString()], 'birth_date'],
    'invalid phone' => [['phone' => 'call me'], 'phone'],
    'missing city' => [['city' => null], 'city'],
    'summary too long' => [['summary' => str_repeat('a', 2001)], 'summary'],
]);

test('a guest cannot see or update a profile', function () {
    $this->app['auth']->forgetGuards();

    $this->getJson(route('v1.me.profile.show'))->assertUnauthorized();
    $this->putJson(route('v1.me.profile.update'), profileData())->assertUnauthorized();
});
