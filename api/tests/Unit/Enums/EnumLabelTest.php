<?php

use App\Enums\EducationLevel;
use App\Enums\LanguageLevel;
use App\Enums\SkillCategory;
use App\Enums\SkillLevel;

// If a case is added without a label, match() throws UnhandledMatchError and this test fails.
test('every case has a readable label', function (string $enum) {
    foreach ($enum::cases() as $case) {
        expect($case->label())->toBeString()->not->toBeEmpty();
    }
})->with([
    'EducationLevel' => EducationLevel::class,
    'LanguageLevel' => LanguageLevel::class,
    'SkillCategory' => SkillCategory::class,
    'SkillLevel' => SkillLevel::class,
]);

test('labels are unique within each enum', function (string $enum) {
    $labels = array_map(fn ($case) => $case->label(), $enum::cases());

    expect($labels)->toBe(array_unique($labels));
})->with([
    'EducationLevel' => EducationLevel::class,
    'LanguageLevel' => LanguageLevel::class,
    'SkillCategory' => SkillCategory::class,
    'SkillLevel' => SkillLevel::class,
]);

test('labels are human readable', function (BackedEnum $case, string $label) {
    expect($case->label())->toBe($label);
})->with([
    [EducationLevel::HighSchool, 'High school'],
    [EducationLevel::Undergraduate, "Bachelor's degree"],
    [LanguageLevel::B2, 'B2 (Upper intermediate)'],
    [LanguageLevel::Native, 'Native'],
    [SkillCategory::Soft, 'Soft skills'],
    [SkillLevel::Expert, 'Expert'],
]);
