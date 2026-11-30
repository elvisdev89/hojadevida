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
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->user = Sanctum::actingAs(User::factory()->create(['email' => 'ana@example.com']));
});

/**
 * Give the user a complete CV with $count records in every section.
 */
function fillCv(User $user, int $count): void
{
    Profile::factory()->for($user)->create();
    Education::factory()->count($count)->for($user)->create();
    WorkExperience::factory()->count($count)->for($user)->create();
    CvReference::factory()->count($count)->for($user)->create();
    Skill::factory()->count($count)->for($user)->create();
    Course::factory()->count($count)->for($user)->create();

    Language::factory()->count($count)->create()->each(
        fn (Language $language) => $user->languages()->attach($language, ['level' => LanguageLevel::B2]),
    );
}

test('a user can see their whole CV in one response', function () {
    fillCv($this->user, 2);

    $this->getJson(route('v1.me.cv.show'))
        ->assertOk()
        ->assertJsonPath('data.email', 'ana@example.com')
        ->assertJsonStructure(['data' => [
            'email',
            'profile' => ['first_name', 'last_name', 'birth_date', 'phone', 'city'],
            'educations' => [['id', 'institution', 'title', 'level']],
            'work_experiences' => [['id', 'company', 'position', 'responsibilities']],
            'references' => [['id', 'full_name', 'type', 'phone']],
            'skills' => [['id', 'name', 'category', 'level']],
            'languages' => [['id', 'code', 'name', 'level', 'certification']],
            'courses' => [['id', 'name', 'institution', 'completed_at']],
        ]])
        ->assertJsonCount(2, 'data.educations')
        ->assertJsonCount(2, 'data.work_experiences')
        ->assertJsonCount(2, 'data.references')
        ->assertJsonCount(2, 'data.skills')
        ->assertJsonCount(2, 'data.languages')
        ->assertJsonCount(2, 'data.courses');
});

test('an empty CV has a null profile and empty sections', function () {
    $this->getJson(route('v1.me.cv.show'))
        ->assertOk()
        ->assertExactJson(['data' => [
            'email' => 'ana@example.com',
            'profile' => null,
            'educations' => [],
            'work_experiences' => [],
            'references' => [],
            'skills' => [],
            'languages' => [],
            'courses' => [],
        ]]);
});

test('the CV only contains data of the authenticated user', function () {
    fillCv(User::factory()->create(), 2);
    Education::factory()->for($this->user)->create();

    $this->getJson(route('v1.me.cv.show'))
        ->assertOk()
        ->assertJsonPath('data.profile', null)
        ->assertJsonCount(1, 'data.educations')
        ->assertJsonCount(0, 'data.work_experiences')
        ->assertJsonCount(0, 'data.references')
        ->assertJsonCount(0, 'data.skills')
        ->assertJsonCount(0, 'data.languages')
        ->assertJsonCount(0, 'data.courses');
});

test('every CV section keeps the same order as its own endpoint', function () {
    Education::factory()->for($this->user)->create(['start_date' => '2010-01-01']);
    Education::factory()->for($this->user)->current()->create(['start_date' => '2022-01-01']);
    Education::factory()->for($this->user)->create(['start_date' => '2015-01-01']);

    WorkExperience::factory()->for($this->user)->create(['start_date' => '2012-01-01']);
    WorkExperience::factory()->for($this->user)->current()->create(['start_date' => '2023-01-01']);
    WorkExperience::factory()->for($this->user)->create(['start_date' => '2017-01-01']);

    CvReference::factory()->for($this->user)->personal()->create(['full_name' => 'Ana']);
    CvReference::factory()->for($this->user)->create(['full_name' => 'Zoe']);
    CvReference::factory()->for($this->user)->create(['full_name' => 'Bruno']);

    Skill::factory()->for($this->user)->create(['name' => 'PHP', 'category' => 'technical']);
    Skill::factory()->for($this->user)->create(['name' => 'Teamwork', 'category' => 'soft']);
    Skill::factory()->for($this->user)->create(['name' => 'Laravel', 'category' => 'technical']);

    $this->user->languages()->attach(Language::factory()->create(['name' => 'Spanish']), ['level' => LanguageLevel::Native]);
    $this->user->languages()->attach(Language::factory()->create(['name' => 'English']), ['level' => LanguageLevel::B2]);

    Course::factory()->for($this->user)->create(['completed_at' => '2020-01-01']);
    Course::factory()->for($this->user)->create(['completed_at' => '2024-01-01']);

    $cv = $this->getJson(route('v1.me.cv.show'))->assertOk()->json('data');

    expect(array_column($cv['educations'], 'start_date'))->toBe(['2022-01-01', '2015-01-01', '2010-01-01'])
        ->and(array_column($cv['work_experiences'], 'start_date'))->toBe(['2023-01-01', '2017-01-01', '2012-01-01'])
        ->and(array_column($cv['references'], 'full_name'))->toBe(['Bruno', 'Zoe', 'Ana'])
        ->and(array_column($cv['skills'], 'name'))->toBe(['Teamwork', 'Laravel', 'PHP'])
        ->and(array_column($cv['languages'], 'name'))->toBe(['English', 'Spanish'])
        ->and(array_column($cv['courses'], 'completed_at'))->toBe(['2024-01-01', '2020-01-01']);
});

test('the number of queries does not grow with the size of the CV', function () {
    $countQueries = function (): int {
        DB::flushQueryLog();
        DB::enableQueryLog();

        $this->getJson(route('v1.me.cv.show'))->assertOk();

        return count(DB::getQueryLog());
    };

    fillCv($this->user, 1);
    $this->user->unsetRelations();
    $small = $countQueries();

    $bigUser = User::factory()->create();
    fillCv($bigUser, 5);
    Sanctum::actingAs($bigUser);
    $big = $countQueries();

    // One query per relation (eager loading), no matter how many records there are.
    expect($big)->toBe($small)->toBeLessThanOrEqual(7);
});

test('a guest cannot see the CV', function () {
    $this->app['auth']->forgetGuards();

    $this->getJson(route('v1.me.cv.show'))->assertUnauthorized();
});
