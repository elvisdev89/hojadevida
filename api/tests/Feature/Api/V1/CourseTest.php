<?php

use App\Models\Course;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->user = Sanctum::actingAs(User::factory()->create());
});

function courseData(array $overrides = []): array
{
    return [
        'name' => 'AWS Certified Developer',
        'institution' => 'Amazon Web Services',
        'completed_at' => '2024-05-10',
        'expires_at' => '2027-05-10',
        ...$overrides,
    ];
}

// index

test('a user can list their courses, most recent first', function () {
    Course::factory()->for($this->user)->create(['completed_at' => '2020-01-01']);
    Course::factory()->for($this->user)->create(['completed_at' => '2024-01-01']);
    Course::factory()->for($this->user)->create(['completed_at' => '2022-01-01']);
    Course::factory()->create();

    $this->getJson(route('v1.me.courses.index'))
        ->assertOk()
        ->assertJsonCount(3, 'data')
        ->assertJsonPath('data.0.completed_at', '2024-01-01')
        ->assertJsonPath('data.1.completed_at', '2022-01-01')
        ->assertJsonPath('data.2.completed_at', '2020-01-01');
});

// store

test('a user can add a course', function () {
    $this->postJson(route('v1.me.courses.store'), courseData())
        ->assertCreated()
        ->assertExactJson(['data' => [
            'id' => Course::sole()->id,
            'name' => 'AWS Certified Developer',
            'institution' => 'Amazon Web Services',
            'completed_at' => '2024-05-10',
            'expires_at' => '2027-05-10',
            'has_certificate' => false,
        ]]);

    expect($this->user->courses()->count())->toBe(1);
});

test('the expiration date is optional', function () {
    $data = courseData();
    unset($data['expires_at']);

    $this->postJson(route('v1.me.courses.store'), $data)
        ->assertCreated()
        ->assertJsonPath('data.expires_at', null);
});

test('a certificate path cannot be set through the API', function () {
    $this->postJson(route('v1.me.courses.store'), courseData(['certificate_path' => 'certificates/hack.pdf']))
        ->assertCreated();

    expect(Course::sole()->certificate_path)->toBeNull();
});

test('a new course always belongs to the authenticated user', function () {
    $otherUser = User::factory()->create();

    $this->postJson(route('v1.me.courses.store'), courseData(['user_id' => $otherUser->id]))
        ->assertCreated();

    expect($otherUser->courses()->count())->toBe(0);
});

test('course input is validated', function (array $input, string $field) {
    $this->postJson(route('v1.me.courses.store'), courseData($input))
        ->assertUnprocessable()
        ->assertJsonValidationErrors($field);

    expect(Course::count())->toBe(0);
})->with([
    'missing name' => [['name' => null], 'name'],
    'name too long' => [['name' => str_repeat('a', 151)], 'name'],
    'name is not text' => [['name' => ['AWS']], 'name'],
    'missing institution' => [['institution' => null], 'institution'],
    'institution is not text' => [['institution' => ['Amazon']], 'institution'],
    'missing completion date' => [['completed_at' => null], 'completed_at'],
    'completion date in the future' => [['completed_at' => now()->addDay()->toDateString()], 'completed_at'],
    'completion date with wrong format' => [['completed_at' => '10/05/2024'], 'completed_at'],
    'expiration date with wrong format' => [['expires_at' => '05/10/2027'], 'expires_at'],
    'expiration date as a relative date' => [['expires_at' => 'next year'], 'expires_at'],
    'expiration on the completion date' => [['expires_at' => '2024-05-10'], 'expires_at'],
    'expiration before the completion date' => [['expires_at' => '2023-05-10'], 'expires_at'],
]);

test('the expiration date can be in the future', function () {
    $this->postJson(route('v1.me.courses.store'), courseData(['expires_at' => now()->addYears(2)->toDateString()]))
        ->assertCreated();
});

// show

test('a user can see one of their courses', function () {
    $course = Course::factory()->for($this->user)->create();

    $this->getJson(route('v1.me.courses.show', $course))
        ->assertOk()
        ->assertJsonPath('data.id', $course->id);
});

test('a user cannot see a course of another user', function () {
    $course = Course::factory()->create();

    $this->getJson(route('v1.me.courses.show', $course))->assertNotFound();
});

// update

test('a user can update one of their courses', function () {
    $course = Course::factory()->for($this->user)->create();

    $this->putJson(route('v1.me.courses.update', $course), courseData(['name' => 'Laravel Certification']))
        ->assertOk()
        ->assertJsonPath('data.name', 'Laravel Certification');

    expect($course->fresh()->name)->toBe('Laravel Certification');
});

test('an omitted expiration date is cleared on update', function () {
    $course = Course::factory()->for($this->user)->create([
        'completed_at' => '2024-05-10',
        'expires_at' => '2027-05-10',
    ]);

    $data = courseData();
    unset($data['expires_at']);

    $this->putJson(route('v1.me.courses.update', $course), $data)
        ->assertOk()
        ->assertJsonPath('data.expires_at', null);
});

test('an updated course is validated', function () {
    $course = Course::factory()->for($this->user)->create(['name' => 'Original']);

    $this->putJson(route('v1.me.courses.update', $course), courseData(['name' => null]))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('name');

    expect($course->fresh()->name)->toBe('Original');
});

test('a user cannot update a course of another user', function () {
    $course = Course::factory()->create(['name' => 'Original']);

    $this->putJson(route('v1.me.courses.update', $course), courseData())
        ->assertNotFound();

    expect($course->fresh()->name)->toBe('Original');
});

test('updating a course of another user responds 404 even with invalid data', function () {
    $course = Course::factory()->create();

    $this->putJson(route('v1.me.courses.update', $course), [])
        ->assertNotFound();
});

// destroy

test('a user can delete one of their courses', function () {
    $course = Course::factory()->for($this->user)->create();

    $this->deleteJson(route('v1.me.courses.destroy', $course))->assertNoContent();

    $this->assertModelMissing($course);
});

test('a user cannot delete a course of another user', function () {
    $course = Course::factory()->create();

    $this->deleteJson(route('v1.me.courses.destroy', $course))->assertNotFound();

    $this->assertModelExists($course);
});

// authentication

test('a guest cannot access courses', function () {
    $this->app['auth']->forgetGuards();
    $course = Course::factory()->create();

    $this->getJson(route('v1.me.courses.index'))->assertUnauthorized();
    $this->postJson(route('v1.me.courses.store'), courseData())->assertUnauthorized();
    $this->getJson(route('v1.me.courses.show', $course))->assertUnauthorized();
    $this->putJson(route('v1.me.courses.update', $course), courseData())->assertUnauthorized();
    $this->deleteJson(route('v1.me.courses.destroy', $course))->assertUnauthorized();
});
