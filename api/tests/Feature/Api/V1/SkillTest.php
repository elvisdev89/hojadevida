<?php

use App\Enums\SkillCategory;
use App\Models\Skill;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->user = Sanctum::actingAs(User::factory()->create());
});

function skillData(array $overrides = []): array
{
    return [
        'name' => 'Laravel',
        'category' => 'technical',
        'level' => 'advanced',
        ...$overrides,
    ];
}

// index

test('a user can list their skills ordered by category and name', function () {
    Skill::factory()->for($this->user)->create(['name' => 'PHP', 'category' => SkillCategory::Technical]);
    Skill::factory()->for($this->user)->create(['name' => 'Teamwork', 'category' => SkillCategory::Soft]);
    Skill::factory()->for($this->user)->create(['name' => 'Laravel', 'category' => SkillCategory::Technical]);
    Skill::factory()->create();

    $this->getJson(route('v1.me.skills.index'))
        ->assertOk()
        ->assertJsonCount(3, 'data')
        ->assertJsonPath('data.0.name', 'Teamwork')
        ->assertJsonPath('data.1.name', 'Laravel')
        ->assertJsonPath('data.2.name', 'PHP');
});

// store

test('a user can add a skill', function () {
    $this->postJson(route('v1.me.skills.store'), skillData())
        ->assertCreated()
        ->assertJsonPath('data.name', 'Laravel')
        ->assertJsonPath('data.category', 'technical')
        ->assertJsonPath('data.level', 'advanced');

    expect($this->user->skills()->count())->toBe(1);
});

test('a new skill always belongs to the authenticated user', function () {
    $otherUser = User::factory()->create();

    $this->postJson(route('v1.me.skills.store'), skillData(['user_id' => $otherUser->id]))
        ->assertCreated();

    expect($otherUser->skills()->count())->toBe(0);
});

test('skill input is validated', function (array $input, string $field) {
    $this->postJson(route('v1.me.skills.store'), skillData($input))
        ->assertUnprocessable()
        ->assertJsonValidationErrors($field);

    expect(Skill::count())->toBe(0);
})->with([
    'missing name' => [['name' => null], 'name'],
    'name too long' => [['name' => str_repeat('a', 101)], 'name'],
    'missing category' => [['category' => null], 'category'],
    'unknown category' => [['category' => 'magic'], 'category'],
    'missing level' => [['level' => null], 'level'],
    'unknown level' => [['level' => 'godlike'], 'level'],
]);

// uniqueness per user

test('a user cannot repeat a skill name, ignoring case', function () {
    Skill::factory()->for($this->user)->create(['name' => 'Laravel']);

    $this->postJson(route('v1.me.skills.store'), skillData(['name' => 'LARAVEL']))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('name');

    expect($this->user->skills()->count())->toBe(1);
});

test('different users can have a skill with the same name', function () {
    Skill::factory()->create(['name' => 'Laravel']);

    $this->postJson(route('v1.me.skills.store'), skillData(['name' => 'Laravel']))
        ->assertCreated();
});

test('a skill can be updated keeping its own name', function () {
    $skill = Skill::factory()->for($this->user)->create(['name' => 'Laravel', 'level' => 'basic']);

    $this->putJson(route('v1.me.skills.update', $skill), skillData(['name' => 'Laravel', 'level' => 'expert']))
        ->assertOk()
        ->assertJsonPath('data.level', 'expert');
});

test('a skill cannot be renamed to another skill of the same user', function () {
    Skill::factory()->for($this->user)->create(['name' => 'PHP']);
    $skill = Skill::factory()->for($this->user)->create(['name' => 'Laravel']);

    $this->putJson(route('v1.me.skills.update', $skill), skillData(['name' => 'PHP']))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('name');

    expect($skill->fresh()->name)->toBe('Laravel');
});

// show

test('a user can see one of their skills', function () {
    $skill = Skill::factory()->for($this->user)->create();

    $this->getJson(route('v1.me.skills.show', $skill))
        ->assertOk()
        ->assertJsonPath('data.id', $skill->id);
});

test('a user cannot see a skill of another user', function () {
    $skill = Skill::factory()->create();

    $this->getJson(route('v1.me.skills.show', $skill))->assertNotFound();
});

// update

test('a user can update one of their skills', function () {
    $skill = Skill::factory()->for($this->user)->create();

    $this->putJson(route('v1.me.skills.update', $skill), skillData(['name' => 'Docker', 'category' => 'tool']))
        ->assertOk()
        ->assertJsonPath('data.name', 'Docker')
        ->assertJsonPath('data.category', 'tool');

    expect($skill->fresh()->name)->toBe('Docker');
});

test('an updated skill is validated', function () {
    $skill = Skill::factory()->for($this->user)->create(['name' => 'Original']);

    $this->putJson(route('v1.me.skills.update', $skill), skillData(['level' => null]))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('level');

    expect($skill->fresh()->name)->toBe('Original');
});

test('a user cannot update a skill of another user', function () {
    $skill = Skill::factory()->create(['name' => 'Original']);

    $this->putJson(route('v1.me.skills.update', $skill), skillData())
        ->assertNotFound();

    expect($skill->fresh()->name)->toBe('Original');
});

test('updating a skill of another user responds 404 even with invalid data', function () {
    $skill = Skill::factory()->create();

    $this->putJson(route('v1.me.skills.update', $skill), [])
        ->assertNotFound();
});

// destroy

test('a user can delete one of their skills', function () {
    $skill = Skill::factory()->for($this->user)->create();

    $this->deleteJson(route('v1.me.skills.destroy', $skill))->assertNoContent();

    $this->assertModelMissing($skill);
});

test('a user cannot delete a skill of another user', function () {
    $skill = Skill::factory()->create();

    $this->deleteJson(route('v1.me.skills.destroy', $skill))->assertNotFound();

    $this->assertModelExists($skill);
});

// authentication

test('a guest cannot access skills', function () {
    $this->app['auth']->forgetGuards();
    $skill = Skill::factory()->create();

    $this->getJson(route('v1.me.skills.index'))->assertUnauthorized();
    $this->postJson(route('v1.me.skills.store'), skillData())->assertUnauthorized();
    $this->getJson(route('v1.me.skills.show', $skill))->assertUnauthorized();
    $this->putJson(route('v1.me.skills.update', $skill), skillData())->assertUnauthorized();
    $this->deleteJson(route('v1.me.skills.destroy', $skill))->assertUnauthorized();
});
