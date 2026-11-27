<?php

use App\Enums\LanguageLevel;
use App\Models\Language;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->user = Sanctum::actingAs(User::factory()->create());
});

function userLanguageData(Language $language, array $overrides = []): array
{
    return [
        'language_id' => $language->id,
        'level' => 'B2',
        'certification' => 'IELTS',
        ...$overrides,
    ];
}

// index

test('a user can list the languages they speak ordered by name', function () {
    $spanish = Language::factory()->create(['name' => 'Spanish']);
    $english = Language::factory()->create(['name' => 'English']);
    Language::factory()->create(['name' => 'German']);
    User::factory()->create()->languages()->attach($spanish, ['level' => LanguageLevel::A1]);

    $this->user->languages()->attach($spanish, ['level' => LanguageLevel::Native, 'certification' => null]);
    $this->user->languages()->attach($english, ['level' => LanguageLevel::B2, 'certification' => 'IELTS']);

    $this->getJson(route('v1.me.languages.index'))
        ->assertOk()
        ->assertExactJson(['data' => [
            ['id' => $english->id, 'code' => $english->code, 'name' => 'English', 'level' => 'B2', 'certification' => 'IELTS'],
            ['id' => $spanish->id, 'code' => $spanish->code, 'name' => 'Spanish', 'level' => 'native', 'certification' => null],
        ]]);
});

// store

test('a user can add a language from the catalog', function () {
    $language = Language::factory()->create();

    $this->postJson(route('v1.me.languages.store'), userLanguageData($language))
        ->assertCreated()
        ->assertJsonPath('data.id', $language->id)
        ->assertJsonPath('data.level', 'B2')
        ->assertJsonPath('data.certification', 'IELTS');

    expect($this->user->languages()->count())->toBe(1);
});

test('the certification is optional', function () {
    $language = Language::factory()->create();
    $data = userLanguageData($language);
    unset($data['certification']);

    $this->postJson(route('v1.me.languages.store'), $data)
        ->assertCreated()
        ->assertJsonPath('data.certification', null);
});

test('the level is stored as an enum in the pivot', function () {
    $language = Language::factory()->create();

    $this->postJson(route('v1.me.languages.store'), userLanguageData($language, ['level' => 'C1']))
        ->assertCreated();

    expect($this->user->languages()->first()->pivot->level)->toBe(LanguageLevel::C1);
});

test('a user cannot add the same language twice', function () {
    $language = Language::factory()->create();
    $this->user->languages()->attach($language, ['level' => LanguageLevel::A2]);

    $this->postJson(route('v1.me.languages.store'), userLanguageData($language))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('language_id');

    expect($this->user->languages()->count())->toBe(1);
});

test('different users can speak the same language', function () {
    $language = Language::factory()->create();
    User::factory()->create()->languages()->attach($language, ['level' => LanguageLevel::A2]);

    $this->postJson(route('v1.me.languages.store'), userLanguageData($language))
        ->assertCreated();
});

test('user language input is validated', function (array $input, string $field) {
    $language = Language::factory()->create();

    $this->postJson(route('v1.me.languages.store'), userLanguageData($language, $input))
        ->assertUnprocessable()
        ->assertJsonValidationErrors($field);

    expect($this->user->languages()->count())->toBe(0);
})->with([
    'missing language' => [['language_id' => null], 'language_id'],
    'language not in the catalog' => [['language_id' => 999999], 'language_id'],
    'missing level' => [['level' => null], 'level'],
    'unknown level' => [['level' => 'D1'], 'level'],
    'certification too long' => [['certification' => str_repeat('a', 101)], 'certification'],
]);

// update

test('a user can update the level and certification of a language', function () {
    $language = Language::factory()->create();
    $this->user->languages()->attach($language, ['level' => LanguageLevel::B1, 'certification' => 'Old']);

    $this->putJson(route('v1.me.languages.update', $language), ['level' => 'C2', 'certification' => 'CAE'])
        ->assertOk()
        ->assertJsonPath('data.id', $language->id)
        ->assertJsonPath('data.level', 'C2')
        ->assertJsonPath('data.certification', 'CAE');

    expect($this->user->languages()->first()->pivot->level)->toBe(LanguageLevel::C2);
});

test('an omitted certification is cleared on update', function () {
    $language = Language::factory()->create();
    $this->user->languages()->attach($language, ['level' => LanguageLevel::B1, 'certification' => 'Old']);

    $this->putJson(route('v1.me.languages.update', $language), ['level' => 'B2'])
        ->assertOk()
        ->assertJsonPath('data.certification', null);
});

test('an updated language is validated', function () {
    $language = Language::factory()->create();
    $this->user->languages()->attach($language, ['level' => LanguageLevel::B1]);

    $this->putJson(route('v1.me.languages.update', $language), ['level' => 'D1'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('level');

    expect($this->user->languages()->first()->pivot->level)->toBe(LanguageLevel::B1);
});

test('updating a language the user does not speak responds 404', function () {
    $language = Language::factory()->create();
    User::factory()->create()->languages()->attach($language, ['level' => LanguageLevel::B1]);

    $this->putJson(route('v1.me.languages.update', $language), ['level' => 'C2'])
        ->assertNotFound();

    $this->putJson(route('v1.me.languages.update', $language), [])
        ->assertNotFound();
});

test('a language that is not in the catalog responds 404', function () {
    $this->putJson(route('v1.me.languages.update', 999999), ['level' => 'C2'])->assertNotFound();
    $this->deleteJson(route('v1.me.languages.destroy', 999999))->assertNotFound();
});

// destroy

test('a user can remove a language without deleting it from the catalog', function () {
    $language = Language::factory()->create();
    $this->user->languages()->attach($language, ['level' => LanguageLevel::B1]);

    $this->deleteJson(route('v1.me.languages.destroy', $language))->assertNoContent();

    expect($this->user->languages()->count())->toBe(0);
    $this->assertModelExists($language);
});

test('removing a language only affects the authenticated user', function () {
    $language = Language::factory()->create();
    $otherUser = User::factory()->create();
    $otherUser->languages()->attach($language, ['level' => LanguageLevel::B1]);

    $this->deleteJson(route('v1.me.languages.destroy', $language))->assertNotFound();

    expect($otherUser->languages()->count())->toBe(1);
});

// authentication

test('a guest cannot access their languages', function () {
    $this->app['auth']->forgetGuards();
    $language = Language::factory()->create();

    $this->getJson(route('v1.me.languages.index'))->assertUnauthorized();
    $this->postJson(route('v1.me.languages.store'), userLanguageData($language))->assertUnauthorized();
    $this->putJson(route('v1.me.languages.update', $language), ['level' => 'C2'])->assertUnauthorized();
    $this->deleteJson(route('v1.me.languages.destroy', $language))->assertUnauthorized();
});
