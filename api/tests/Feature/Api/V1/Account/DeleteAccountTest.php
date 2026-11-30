<?php

use App\Models\Course;
use App\Models\Language;
use App\Models\Profile;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\PersonalAccessToken;

beforeEach(function () {
    $this->url = route('v1.me.destroy');
    $this->user = User::factory()
        ->has(Profile::factory())
        ->has(Skill::factory()->count(2))
        ->create(['password' => 'secret123']);
    $this->token = $this->user->createToken('api')->plainTextToken;
});

test('a user can delete their account with all of its data and tokens', function () {
    $this->user->createToken('api');
    $language = Language::factory()->create();
    $this->user->languages()->attach($language, ['level' => 'B2']);

    $this->withToken($this->token)
        ->deleteJson($this->url, ['password' => 'secret123'])
        ->assertNoContent();

    $this->assertModelMissing($this->user);
    $this->assertDatabaseMissing('personal_access_tokens', ['tokenable_id' => $this->user->id]);
    $this->assertDatabaseMissing('profiles', ['user_id' => $this->user->id]);
    $this->assertDatabaseMissing('skills', ['user_id' => $this->user->id]);
    $this->assertDatabaseMissing('language_user', ['user_id' => $this->user->id]);
    $this->assertModelExists($language);
});

test('the token stops working after the account is deleted', function () {
    $this->withToken($this->token)
        ->deleteJson($this->url, ['password' => 'secret123'])
        ->assertNoContent();

    $this->app['auth']->forgetGuards();

    $this->withToken($this->token)
        ->getJson(route('v1.me.show'))
        ->assertUnauthorized();
});

test('deleting an account does not affect other users', function () {
    $otherUser = User::factory()->has(Skill::factory())->create();
    $otherUserToken = $otherUser->createToken('api')->plainTextToken;

    $this->withToken($this->token)
        ->deleteJson($this->url, ['password' => 'secret123'])
        ->assertNoContent();

    $this->assertModelExists($otherUser);
    expect($otherUser->skills()->count())->toBe(1)
        ->and(PersonalAccessToken::findToken($otherUserToken))->not->toBeNull();
});

test('the account is not deleted without the correct password', function (array $input) {
    $this->withToken($this->token)
        ->deleteJson($this->url, $input)
        ->assertUnprocessable()
        ->assertJsonValidationErrors('password');

    $this->assertModelExists($this->user);
    expect($this->user->skills()->count())->toBe(2)
        ->and($this->user->tokens()->count())->toBe(1);
})->with([
    'wrong password' => [['password' => 'wrong-password1']],
    'missing password' => [[]],
]);

// Files

/**
 * Give the user a profile photo and certificates on fake disks, as the upload endpoints would.
 * Returns the paths that were created.
 *
 * @return array{photo: string, certificates: list<string>}
 */
function giveUserFiles(User $user, string $prefix): array
{
    $photo = "photos/{$prefix}.jpg";
    Storage::disk('public')->put($photo, 'image');
    $user->profile->photo_path = $photo;
    $user->profile->save();

    $certificates = [];
    foreach ([1, 2] as $number) {
        $path = "certificates/{$prefix}-{$number}.pdf";
        Storage::disk('local')->put($path, 'pdf');

        $course = Course::factory()->for($user)->create();
        $course->certificate_path = $path;
        $course->save();

        $certificates[] = $path;
    }

    // A course without certificate must not break the deletion
    Course::factory()->for($user)->create();

    return ['photo' => $photo, 'certificates' => $certificates];
}

test('deleting the account also deletes the photo and the certificates', function () {
    Storage::fake('public');
    Storage::fake('local');
    $files = giveUserFiles($this->user, 'mine');

    $this->withToken($this->token)
        ->deleteJson($this->url, ['password' => 'secret123'])
        ->assertNoContent();

    Storage::disk('public')->assertMissing($files['photo']);
    foreach ($files['certificates'] as $certificate) {
        Storage::disk('local')->assertMissing($certificate);
    }
});

test('deleting the account keeps the files of other users', function () {
    Storage::fake('public');
    Storage::fake('local');
    giveUserFiles($this->user, 'mine');
    $otherFiles = giveUserFiles(User::factory()->has(Profile::factory())->create(), 'other');

    $this->withToken($this->token)
        ->deleteJson($this->url, ['password' => 'secret123'])
        ->assertNoContent();

    Storage::disk('public')->assertExists($otherFiles['photo']);
    foreach ($otherFiles['certificates'] as $certificate) {
        Storage::disk('local')->assertExists($certificate);
    }
});

test('an account without profile or files can be deleted', function () {
    Storage::fake('public');
    Storage::fake('local');
    $user = User::factory()->create(['password' => 'secret123']);

    $this->withToken($user->createToken('api')->plainTextToken)
        ->deleteJson($this->url, ['password' => 'secret123'])
        ->assertNoContent();

    $this->assertModelMissing($user);
});

test('no file is deleted when the password is wrong', function () {
    Storage::fake('public');
    Storage::fake('local');
    $files = giveUserFiles($this->user, 'mine');

    $this->withToken($this->token)
        ->deleteJson($this->url, ['password' => 'wrong-password1'])
        ->assertUnprocessable();

    Storage::disk('public')->assertExists($files['photo']);
    foreach ($files['certificates'] as $certificate) {
        Storage::disk('local')->assertExists($certificate);
    }
});

test('a guest cannot delete an account', function () {
    $this->deleteJson($this->url, ['password' => 'secret123'])->assertUnauthorized();

    $this->assertModelExists($this->user);
});
