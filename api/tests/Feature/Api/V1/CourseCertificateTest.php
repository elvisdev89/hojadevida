<?php

use App\Models\Course;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    // Replace the private disk with a temporary one: tests never touch storage/app/private
    Storage::fake('local');

    $this->user = Sanctum::actingAs(User::factory()->create());
});

/**
 * Store a fake certificate for the course, as the upload endpoint would.
 */
function attachCertificate(Course $course, string $path = 'certificates/abc.pdf'): Course
{
    Storage::disk('local')->put($path, 'certificate content');
    $course->certificate_path = $path;
    $course->save();

    return $course;
}

// POST /me/courses/{course}/certificate

test('a user can upload a certificate for one of their courses', function () {
    $course = Course::factory()->for($this->user)->create();

    $this->postJson(route('v1.me.courses.certificate.store', $course), [
        'certificate' => UploadedFile::fake()->create('aws.pdf', 300, 'application/pdf'),
    ])
        ->assertOk()
        ->assertJsonPath('data.id', $course->id)
        ->assertJsonPath('data.has_certificate', true)
        ->assertJsonMissingPath('data.certificate_path');

    $path = $course->fresh()->certificate_path;

    expect($path)->toStartWith('certificates/')->not->toContain('aws.pdf');
    Storage::disk('local')->assertExists($path);
});

test('the certificate is stored on the private disk, not the public one', function () {
    Storage::fake('public');
    $course = Course::factory()->for($this->user)->create();

    $this->postJson(route('v1.me.courses.certificate.store', $course), [
        'certificate' => UploadedFile::fake()->image('diploma.png'),
    ])->assertOk();

    expect(Storage::disk('public')->allFiles())->toBeEmpty()
        ->and(Storage::disk('local')->allFiles())->toHaveCount(1);
});

test('uploading a new certificate replaces and deletes the old one', function () {
    $course = attachCertificate(Course::factory()->for($this->user)->create());

    $this->postJson(route('v1.me.courses.certificate.store', $course), [
        'certificate' => UploadedFile::fake()->create('new.pdf', 100, 'application/pdf'),
    ])->assertOk();

    Storage::disk('local')->assertMissing('certificates/abc.pdf');
    Storage::disk('local')->assertExists($course->fresh()->certificate_path);
});

test('the certificate is validated', function ($certificate) {
    $course = Course::factory()->for($this->user)->create();

    $this->postJson(route('v1.me.courses.certificate.store', $course), ['certificate' => $certificate])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('certificate');

    expect(Storage::disk('local')->allFiles())->toBeEmpty();
})->with([
    'missing' => fn () => null,
    'not a file' => fn () => 'certificate.pdf',
    'a Word document' => fn () => UploadedFile::fake()->create('cert.docx', 100, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
    'an executable' => fn () => UploadedFile::fake()->create('cert.exe', 100, 'application/x-msdownload'),
    'bigger than 5 MB' => fn () => UploadedFile::fake()->create('cert.pdf', 5121, 'application/pdf'),
]);

test('a user cannot upload a certificate to a course of another user', function () {
    $course = Course::factory()->create();

    $this->postJson(route('v1.me.courses.certificate.store', $course), [
        'certificate' => UploadedFile::fake()->create('cert.pdf', 100, 'application/pdf'),
    ])->assertNotFound();

    expect($course->fresh()->certificate_path)->toBeNull()
        ->and(Storage::disk('local')->allFiles())->toBeEmpty();
});

test('uploading to a course of another user responds 404 even without a file', function () {
    $course = Course::factory()->create();

    $this->postJson(route('v1.me.courses.certificate.store', $course), [])->assertNotFound();
});

// GET /me/courses/{course}/certificate

test('a user can download the certificate with a friendly file name', function () {
    $course = attachCertificate(
        Course::factory()->for($this->user)->create(['name' => 'AWS Certified Developer']),
    );

    $response = $this->get(route('v1.me.courses.certificate.show', $course))->assertOk();

    expect($response->streamedContent())->toBe('certificate content')
        ->and($response->headers->get('Content-Disposition'))->toContain('aws-certified-developer.pdf');
});

test('downloading a course without certificate responds 404', function () {
    $course = Course::factory()->for($this->user)->create();

    $this->getJson(route('v1.me.courses.certificate.show', $course))->assertNotFound();
});

test('a user cannot download the certificate of another user', function () {
    $course = attachCertificate(Course::factory()->create());

    $this->getJson(route('v1.me.courses.certificate.show', $course))->assertNotFound();
});

// DELETE /me/courses/{course}/certificate

test('a user can delete the certificate of one of their courses', function () {
    $course = attachCertificate(Course::factory()->for($this->user)->create());

    $this->deleteJson(route('v1.me.courses.certificate.destroy', $course))->assertNoContent();

    expect($course->fresh()->certificate_path)->toBeNull();
    Storage::disk('local')->assertMissing('certificates/abc.pdf');
    $this->assertModelExists($course);
});

test('deleting a certificate that does not exist responds 204', function () {
    $course = Course::factory()->for($this->user)->create();

    $this->deleteJson(route('v1.me.courses.certificate.destroy', $course))->assertNoContent();
});

test('a user cannot delete the certificate of another user', function () {
    $course = attachCertificate(Course::factory()->create());

    $this->deleteJson(route('v1.me.courses.certificate.destroy', $course))->assertNotFound();

    Storage::disk('local')->assertExists('certificates/abc.pdf');
});

// Course and certificate together

test('the course shows whether it has a certificate', function () {
    $course = attachCertificate(Course::factory()->for($this->user)->create());

    $this->getJson(route('v1.me.courses.show', $course))
        ->assertOk()
        ->assertJsonPath('data.has_certificate', true)
        ->assertJsonMissingPath('data.certificate_path');
});

test('deleting a course also deletes its certificate file', function () {
    $course = attachCertificate(Course::factory()->for($this->user)->create());

    $this->deleteJson(route('v1.me.courses.destroy', $course))->assertNoContent();

    $this->assertModelMissing($course);
    Storage::disk('local')->assertMissing('certificates/abc.pdf');
});

test('updating a course keeps its certificate', function () {
    $course = attachCertificate(Course::factory()->for($this->user)->create());

    $this->putJson(route('v1.me.courses.update', $course), [
        'name' => 'Renamed course',
        'institution' => 'Platzi',
        'completed_at' => '2024-01-10',
    ])->assertOk()->assertJsonPath('data.has_certificate', true);

    Storage::disk('local')->assertExists('certificates/abc.pdf');
});

// authentication

test('a guest cannot manage certificates', function () {
    $this->app['auth']->forgetGuards();
    $course = attachCertificate(Course::factory()->create());

    $this->postJson(route('v1.me.courses.certificate.store', $course), [
        'certificate' => UploadedFile::fake()->create('cert.pdf', 100, 'application/pdf'),
    ])->assertUnauthorized();
    $this->getJson(route('v1.me.courses.certificate.show', $course))->assertUnauthorized();
    $this->deleteJson(route('v1.me.courses.certificate.destroy', $course))->assertUnauthorized();
});

// Storage failures

test('a storage failure responds 500 and keeps the current certificate', function () {
    Exceptions::fake();
    $course = attachCertificate(Course::factory()->for($this->user)->create(), 'certificates/current.pdf');
    failingDisk('local');

    $this->postJson(route('v1.me.courses.certificate.store', $course), [
        'certificate' => UploadedFile::fake()->create('aws.pdf', 300, 'application/pdf'),
    ])->assertInternalServerError();

    expect($course->fresh()->certificate_path)->toBe('certificates/current.pdf');
    Exceptions::assertReported(RuntimeException::class);
});
