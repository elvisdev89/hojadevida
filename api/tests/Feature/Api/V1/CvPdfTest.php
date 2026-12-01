<?php

use App\Enums\LanguageLevel;
use App\Models\Course;
use App\Models\CvReference;
use App\Models\Education;
use App\Models\Language;
use App\Models\Profile;
use App\Models\Skill;
use App\Models\User;
use App\Models\WorkExperience;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\View;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->user = Sanctum::actingAs(User::factory()->create(['email' => 'ana@example.com']));
});

/**
 * Render the PDF template as HTML (without dompdf), so its content can be asserted.
 */
function renderCvTemplate(User $user, ?string $photo = null)
{
    return test()->view('pdf.cv', ['user' => $user->loadCv(), 'photo' => $photo]);
}

/**
 * Download the PDF and return the data the controller passed to the template.
 *
 * @return array<string, mixed>
 */
function downloadPdfAndCaptureViewData(): array
{
    $data = [];
    View::composer('pdf.cv', function ($view) use (&$data) {
        $data = $view->getData();
    });

    test()->get(route('v1.me.cv.pdf'))->assertOk();

    return $data;
}

/**
 * Store a fake photo on the public disk and link it to the profile, as the upload endpoint would.
 */
function giveProfilePhoto(Profile $profile, string $name = 'photo.png'): string
{
    $path = UploadedFile::fake()->image($name, 200, 200)->store('photos', 'public');
    $profile->photo_path = $path;
    $profile->save();

    return $path;
}

// GET /me/cv/pdf

test('a user can download their CV as a PDF', function () {
    Profile::factory()->for($this->user)->create(['first_name' => 'Ana', 'last_name' => 'Pérez']);
    WorkExperience::factory()->for($this->user)->create();

    $response = $this->get(route('v1.me.cv.pdf'))->assertOk();

    expect($response->headers->get('Content-Type'))->toBe('application/pdf')
        ->and($response->headers->get('Content-Disposition'))->toContain('attachment')
        ->toContain('ana-perez-cv.pdf')
        ->and($response->getContent())->toStartWith('%PDF-');
});

test('the PDF cannot be generated before creating the profile', function () {
    $this->getJson(route('v1.me.cv.pdf'))->assertNotFound();
});

test('a guest cannot download the PDF', function () {
    $this->app['auth']->forgetGuards();

    $this->getJson(route('v1.me.cv.pdf'))->assertUnauthorized();
});

// Template content

test('the template shows every section of the CV', function () {
    Profile::factory()->for($this->user)->create([
        'first_name' => 'Ana',
        'last_name' => 'Pérez',
        'city' => 'Medellín',
        'summary' => 'Backend developer.',
    ]);
    WorkExperience::factory()->for($this->user)->create(['company' => 'Acme S.A.S.', 'position' => 'Backend Developer']);
    Education::factory()->for($this->user)->create(['institution' => 'Universidad de Antioquia', 'level' => 'high_school']);
    Course::factory()->for($this->user)->create(['name' => 'AWS Certified Developer']);
    Skill::factory()->for($this->user)->create(['name' => 'Laravel', 'category' => 'technical', 'level' => 'expert']);
    $this->user->languages()->attach(Language::factory()->create(['name' => 'English']), [
        'level' => LanguageLevel::B2,
        'certification' => 'IELTS',
    ]);
    CvReference::factory()->for($this->user)->create(['full_name' => 'Carlos Gómez']);

    renderCvTemplate($this->user)
        ->assertSeeInOrder(['Ana', 'Pérez', 'ana@example.com', 'Medellín'])
        ->assertSeeInOrder(['Profile', 'Backend developer.'])
        ->assertSeeInOrder(['Work experience', 'Backend Developer', 'Acme S.A.S.'])
        ->assertSeeInOrder(['Education', 'Universidad de Antioquia', 'High school'])
        ->assertSeeInOrder(['Courses and certifications', 'AWS Certified Developer'])
        ->assertSeeInOrder(['Skills', 'Technical:', 'Laravel (Expert)'])
        ->assertSeeInOrder(['Languages', 'English:', 'B2 (Upper intermediate)', 'IELTS'])
        ->assertSeeInOrder(['References', 'Carlos Gómez']);
});

test('the template shows enum labels instead of the stored values', function () {
    Profile::factory()->for($this->user)->create();
    Education::factory()->for($this->user)->create(['level' => 'undergraduate']);
    Skill::factory()->for($this->user)->create(['name' => 'Teamwork', 'category' => 'soft', 'level' => 'advanced']);
    $this->user->languages()->attach(Language::factory()->create(['name' => 'Spanish']), ['level' => LanguageLevel::Native]);

    renderCvTemplate($this->user)
        ->assertSee("Bachelor's degree")
        ->assertSee('Soft skills:')
        ->assertSee('Teamwork (Advanced)')
        ->assertSee('Spanish:</strong> Native', false)
        ->assertDontSee('undergraduate')
        ->assertDontSee('(advanced)')
        ->assertDontSee('native<', false);
});

test('empty sections are left out of the template', function () {
    Profile::factory()->for($this->user)->create(['summary' => null]);

    renderCvTemplate($this->user)
        ->assertDontSee('Profile</h2>', false)
        ->assertDontSee('Work experience')
        ->assertDontSee('Education')
        ->assertDontSee('Courses and certifications')
        ->assertDontSee('Skills')
        ->assertDontSee('Languages')
        ->assertDontSee('References');
});

test('current jobs and studies show Present instead of an end date', function () {
    Profile::factory()->for($this->user)->create();
    WorkExperience::factory()->for($this->user)->current()->create(['start_date' => '2023-02-01']);

    renderCvTemplate($this->user)->assertSee('Feb 2023 – Present');
});

test('user text is escaped in the template', function () {
    Profile::factory()->for($this->user)->create([
        'first_name' => '<b>Ana</b>',
        'summary' => '<script>alert("xss")</script>',
    ]);
    WorkExperience::factory()->for($this->user)->create(['responsibilities' => '<img src="http://evil.test/x.png">']);

    renderCvTemplate($this->user)
        ->assertDontSee('<script>', false)
        ->assertDontSee('<b>Ana</b>', false)
        ->assertDontSee('<img', false)
        ->assertSee('&lt;script&gt;', false);
});

test('line breaks in long texts become <br> tags', function () {
    Profile::factory()->for($this->user)->create(['summary' => "First line\nSecond line"]);

    renderCvTemplate($this->user)->assertSee("First line<br />\nSecond line", false);
});

// Profile photo

test('the profile photo is embedded in the PDF as a data URI', function () {
    Storage::fake('public');
    $profile = Profile::factory()->for($this->user)->create();
    $path = giveProfilePhoto($profile);

    $data = downloadPdfAndCaptureViewData();

    expect($data['photo'])
        ->toStartWith('data:image/png;base64,')
        ->toBe('data:image/png;base64,'.base64_encode(Storage::disk('public')->get($path)));
});

test('the PDF with a photo contains an image', function (string $name) {
    Storage::fake('public');
    giveProfilePhoto(Profile::factory()->for($this->user)->create(), $name);

    $content = $this->get(route('v1.me.cv.pdf'))->assertOk()->getContent();

    expect($content)->toStartWith('%PDF-')->toContain('/Subtype /Image');
})->with(['photo.jpg', 'photo.png', 'photo.webp']);

test('the PDF without a photo has no image', function () {
    Profile::factory()->for($this->user)->create(['photo_path' => null]);

    expect(downloadPdfAndCaptureViewData()['photo'])->toBeNull();

    $content = $this->get(route('v1.me.cv.pdf'))->getContent();
    expect($content)->not->toContain('/Subtype /Image');
});

test('the PDF is generated without the photo when the file is missing on disk', function () {
    Storage::fake('public');
    $profile = Profile::factory()->for($this->user)->create();
    $path = giveProfilePhoto($profile);
    Storage::disk('public')->delete($path);

    expect(downloadPdfAndCaptureViewData()['photo'])->toBeNull();
});

test('the template shows the photo only when there is one', function () {
    Profile::factory()->for($this->user)->create();

    renderCvTemplate($this->user, 'data:image/png;base64,AAAA')
        ->assertSee('<img src="data:image/png;base64,AAAA"', false);

    renderCvTemplate($this->user)->assertDontSee('<img', false);
});
