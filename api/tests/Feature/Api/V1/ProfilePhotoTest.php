<?php

use App\Models\Profile;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    // Replace the public disk with a temporary one: tests never touch storage/app/public
    Storage::fake('public');

    $this->user = Sanctum::actingAs(User::factory()->create());
});

// POST /me/profile/photo

test('a user can upload a profile photo', function () {
    $profile = Profile::factory()->for($this->user)->create();

    $response = $this->postJson(route('v1.me.profile.photo.store'), [
        'photo' => UploadedFile::fake()->image('me.jpg', 600, 600),
    ]);

    $path = $profile->fresh()->photo_path;

    $response->assertOk()
        ->assertJsonPath('data.photo_url', Storage::disk('public')->url($path))
        ->assertJsonMissingPath('data.photo_path');

    expect($path)->toStartWith('photos/')
        ->not->toContain('me.jpg');
    Storage::disk('public')->assertExists($path);
});

test('uploading a new photo replaces and deletes the old one', function () {
    $profile = Profile::factory()->for($this->user)->create();

    $this->postJson(route('v1.me.profile.photo.store'), ['photo' => UploadedFile::fake()->image('old.jpg')])->assertOk();
    $oldPath = $profile->fresh()->photo_path;

    $this->postJson(route('v1.me.profile.photo.store'), ['photo' => UploadedFile::fake()->image('new.png')])->assertOk();
    $newPath = $profile->fresh()->photo_path;

    expect($newPath)->not->toBe($oldPath);
    Storage::disk('public')->assertMissing($oldPath);
    Storage::disk('public')->assertExists($newPath);
});

test('a photo cannot be uploaded before creating the profile', function () {
    $this->postJson(route('v1.me.profile.photo.store'), [
        'photo' => UploadedFile::fake()->image('me.jpg'),
    ])->assertNotFound();

    expect(Storage::disk('public')->allFiles())->toBeEmpty();
});

test('the photo is validated', function ($photo) {
    Profile::factory()->for($this->user)->create();

    $this->postJson(route('v1.me.profile.photo.store'), ['photo' => $photo])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('photo');

    expect(Storage::disk('public')->allFiles())->toBeEmpty();
})->with([
    // Closures: Pest creates each fake file when the test runs
    'missing' => fn () => null,
    'not a file' => fn () => 'photo.jpg',
    'a PDF' => fn () => UploadedFile::fake()->create('cv.pdf', 100, 'application/pdf'),
    'an SVG' => fn () => UploadedFile::fake()->create('logo.svg', 10, 'image/svg+xml'),
    'a GIF' => fn () => UploadedFile::fake()->image('anim.gif'),
    'bigger than 2 MB' => fn () => UploadedFile::fake()->image('big.jpg')->size(2049),
    'wider than 4000 px' => fn () => UploadedFile::fake()->image('wide.jpg', 4001, 10),
]);

test('the photo path cannot be set through the profile endpoint', function () {
    $profile = Profile::factory()->for($this->user)->create();

    $this->putJson(route('v1.me.profile.update'), [
        ...$profile->only(['first_name', 'last_name', 'identification_type', 'identification_number', 'phone', 'city']),
        'birth_date' => $profile->birth_date->toDateString(),
        'photo_path' => '../../.env',
    ])
        ->assertOk()
        ->assertJsonPath('data.photo_url', null);

    expect($this->user->profile->fresh()->photo_path)->toBeNull();
});

// GET /me/profile

test('the profile shows the photo url', function () {
    $profile = Profile::factory()->for($this->user)->make();
    $profile->photo_path = 'photos/abc.jpg';
    $profile->save();

    $this->getJson(route('v1.me.profile.show'))
        ->assertJsonPath('data.photo_url', Storage::disk('public')->url('photos/abc.jpg'));
});

test('the profile shows a null photo url without a photo', function () {
    Profile::factory()->for($this->user)->create();

    $this->getJson(route('v1.me.profile.show'))->assertJsonPath('data.photo_url', null);
});

// DELETE /me/profile/photo

test('a user can delete their profile photo', function () {
    $profile = Profile::factory()->for($this->user)->create();
    $this->postJson(route('v1.me.profile.photo.store'), ['photo' => UploadedFile::fake()->image('me.jpg')]);
    $path = $profile->fresh()->photo_path;

    $this->deleteJson(route('v1.me.profile.photo.destroy'))->assertNoContent();

    expect($profile->fresh()->photo_path)->toBeNull();
    Storage::disk('public')->assertMissing($path);
});

test('deleting a photo that does not exist responds 204', function () {
    Profile::factory()->for($this->user)->create();

    $this->deleteJson(route('v1.me.profile.photo.destroy'))->assertNoContent();
});

test('deleting the photo without a profile responds 404', function () {
    $this->deleteJson(route('v1.me.profile.photo.destroy'))->assertNotFound();
});

test('a user only changes their own photo', function () {
    $other = Profile::factory()->create();
    $other->photo_path = 'photos/other.jpg';
    $other->save();
    Storage::disk('public')->put('photos/other.jpg', 'image');
    Profile::factory()->for($this->user)->create();

    $this->postJson(route('v1.me.profile.photo.store'), ['photo' => UploadedFile::fake()->image('me.jpg')])->assertOk();
    $this->deleteJson(route('v1.me.profile.photo.destroy'))->assertNoContent();

    expect($other->fresh()->photo_path)->toBe('photos/other.jpg');
    Storage::disk('public')->assertExists('photos/other.jpg');
});

// authentication

test('a guest cannot manage a profile photo', function () {
    $this->app['auth']->forgetGuards();

    $this->postJson(route('v1.me.profile.photo.store'), ['photo' => UploadedFile::fake()->image('me.jpg')])
        ->assertUnauthorized();
    $this->deleteJson(route('v1.me.profile.photo.destroy'))->assertUnauthorized();
});

// Storage failures

test('a storage failure responds 500 and keeps the current photo', function () {
    Exceptions::fake();
    $profile = Profile::factory()->for($this->user)->create();
    $profile->photo_path = 'photos/current.jpg';
    $profile->save();
    failingDisk('public');

    $this->postJson(route('v1.me.profile.photo.store'), ['photo' => UploadedFile::fake()->image('me.jpg')])
        ->assertInternalServerError();

    // Before the fix, false was saved in photo_path and the response was 200
    expect($profile->fresh()->photo_path)->toBe('photos/current.jpg');
    Exceptions::assertReported(fn (RuntimeException $e) => $e->getMessage() === 'The profile photo could not be stored');
});
