<?php

use App\Models\User;
use App\Models\WorkExperience;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->user = Sanctum::actingAs(User::factory()->create());
});

function workExperienceData(array $overrides = []): array
{
    return [
        'company' => 'Acme S.A.S.',
        'position' => 'Backend Developer',
        'start_date' => '2019-03-01',
        'is_current' => false,
        'end_date' => '2023-08-31',
        'responsibilities' => 'Design and maintain REST APIs.',
        'achievements' => 'Reduced response times by 40%.',
        ...$overrides,
    ];
}

// index

test('a user can list their work experience, current jobs first', function () {
    WorkExperience::factory()->for($this->user)->create(['start_date' => '2012-01-01']);
    WorkExperience::factory()->for($this->user)->current()->create(['start_date' => '2023-01-01']);
    WorkExperience::factory()->for($this->user)->create(['start_date' => '2017-01-01']);
    WorkExperience::factory()->create();

    $this->getJson(route('v1.me.work-experiences.index'))
        ->assertOk()
        ->assertJsonCount(3, 'data')
        ->assertJsonPath('data.0.is_current', true)
        ->assertJsonPath('data.1.start_date', '2017-01-01')
        ->assertJsonPath('data.2.start_date', '2012-01-01');
});

// store

test('a user can add work experience', function () {
    $this->postJson(route('v1.me.work-experiences.store'), workExperienceData())
        ->assertCreated()
        ->assertJsonPath('data.company', 'Acme S.A.S.')
        ->assertJsonPath('data.end_date', '2023-08-31')
        ->assertJsonPath('data.achievements', 'Reduced response times by 40%.');

    expect($this->user->workExperiences()->count())->toBe(1);
});

test('a user can add a current job without an end date', function () {
    $data = workExperienceData(['is_current' => true]);
    unset($data['end_date']);

    $this->postJson(route('v1.me.work-experiences.store'), $data)
        ->assertCreated()
        ->assertJsonPath('data.is_current', true)
        ->assertJsonPath('data.end_date', null);
});

test('achievements are optional', function () {
    $data = workExperienceData();
    unset($data['achievements']);

    $this->postJson(route('v1.me.work-experiences.store'), $data)
        ->assertCreated()
        ->assertJsonPath('data.achievements', null);
});

test('new work experience always belongs to the authenticated user', function () {
    $otherUser = User::factory()->create();

    $this->postJson(route('v1.me.work-experiences.store'), workExperienceData(['user_id' => $otherUser->id]))
        ->assertCreated();

    expect($otherUser->workExperiences()->count())->toBe(0);
});

test('work experience input is validated', function (array $input, string $field) {
    $this->postJson(route('v1.me.work-experiences.store'), workExperienceData($input))
        ->assertUnprocessable()
        ->assertJsonValidationErrors($field);

    expect(WorkExperience::count())->toBe(0);
})->with([
    'missing company' => [['company' => null], 'company'],
    'company too long' => [['company' => str_repeat('a', 151)], 'company'],
    'missing position' => [['position' => null], 'position'],
    'missing responsibilities' => [['responsibilities' => null], 'responsibilities'],
    'responsibilities too long' => [['responsibilities' => str_repeat('a', 2001)], 'responsibilities'],
    'achievements too long' => [['achievements' => str_repeat('a', 2001)], 'achievements'],
    'start date in the future' => [['start_date' => now()->addDay()->toDateString()], 'start_date'],
    'start date with wrong format' => [['start_date' => '01/03/2019'], 'start_date'],
    'missing is_current' => [['is_current' => null], 'is_current'],
    'finished without end date' => [['is_current' => false, 'end_date' => null], 'end_date'],
    'current with end date' => [['is_current' => true, 'end_date' => '2023-08-31'], 'end_date'],
    'end date before start date' => [['end_date' => '2018-12-31'], 'end_date'],
    'end date in the future' => [['end_date' => now()->addDay()->toDateString()], 'end_date'],
]);

// show

test('a user can see one of their work experiences', function () {
    $experience = WorkExperience::factory()->for($this->user)->create();

    $this->getJson(route('v1.me.work-experiences.show', $experience))
        ->assertOk()
        ->assertJsonPath('data.id', $experience->id);
});

test('a user cannot see work experience of another user', function () {
    $experience = WorkExperience::factory()->create();

    $this->getJson(route('v1.me.work-experiences.show', $experience))->assertNotFound();
});

// update

test('a user can update one of their work experiences', function () {
    $experience = WorkExperience::factory()->for($this->user)->create();

    $this->putJson(route('v1.me.work-experiences.update', $experience), workExperienceData(['position' => 'Tech Lead']))
        ->assertOk()
        ->assertJsonPath('data.position', 'Tech Lead');

    expect($experience->fresh()->position)->toBe('Tech Lead');
});

test('omitted optional fields are cleared on update', function () {
    $experience = WorkExperience::factory()->for($this->user)->create(['achievements' => 'Old achievement']);

    $data = workExperienceData();
    unset($data['achievements']);

    $this->putJson(route('v1.me.work-experiences.update', $experience), $data)
        ->assertOk()
        ->assertJsonPath('data.achievements', null);
});

test('updated work experience is validated', function () {
    $experience = WorkExperience::factory()->for($this->user)->create(['company' => 'Original']);

    $this->putJson(route('v1.me.work-experiences.update', $experience), workExperienceData(['company' => null]))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('company');

    expect($experience->fresh()->company)->toBe('Original');
});

test('a user cannot update work experience of another user', function () {
    $experience = WorkExperience::factory()->create(['company' => 'Original']);

    $this->putJson(route('v1.me.work-experiences.update', $experience), workExperienceData())
        ->assertNotFound();

    expect($experience->fresh()->company)->toBe('Original');
});

test('updating work experience of another user responds 404 even with invalid data', function () {
    $experience = WorkExperience::factory()->create();

    $this->putJson(route('v1.me.work-experiences.update', $experience), [])
        ->assertNotFound();
});

// destroy

test('a user can delete one of their work experiences', function () {
    $experience = WorkExperience::factory()->for($this->user)->create();

    $this->deleteJson(route('v1.me.work-experiences.destroy', $experience))->assertNoContent();

    $this->assertModelMissing($experience);
});

test('a user cannot delete work experience of another user', function () {
    $experience = WorkExperience::factory()->create();

    $this->deleteJson(route('v1.me.work-experiences.destroy', $experience))->assertNotFound();

    $this->assertModelExists($experience);
});

// authentication

test('a guest cannot access work experience', function () {
    $this->app['auth']->forgetGuards();
    $experience = WorkExperience::factory()->create();

    $this->getJson(route('v1.me.work-experiences.index'))->assertUnauthorized();
    $this->postJson(route('v1.me.work-experiences.store'), workExperienceData())->assertUnauthorized();
    $this->getJson(route('v1.me.work-experiences.show', $experience))->assertUnauthorized();
    $this->putJson(route('v1.me.work-experiences.update', $experience), workExperienceData())->assertUnauthorized();
    $this->deleteJson(route('v1.me.work-experiences.destroy', $experience))->assertUnauthorized();
});
