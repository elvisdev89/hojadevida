<?php

use App\Http\Controllers\Api\V1\AccountController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CourseCertificateController;
use App\Http\Controllers\Api\V1\CourseController;
use App\Http\Controllers\Api\V1\CvController;
use App\Http\Controllers\Api\V1\CvPdfController;
use App\Http\Controllers\Api\V1\CvReferenceController;
use App\Http\Controllers\Api\V1\EducationController;
use App\Http\Controllers\Api\V1\LanguageController;
use App\Http\Controllers\Api\V1\ProfileController;
use App\Http\Controllers\Api\V1\ProfilePhotoController;
use App\Http\Controllers\Api\V1\SkillController;
use App\Http\Controllers\Api\V1\UserLanguageController;
use App\Http\Controllers\Api\V1\WorkExperienceController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('v1.')->group(function () {
    // Public routes
    Route::post('auth/register', [AuthController::class, 'register'])
        ->middleware('throttle:register')
        ->name('auth.register');
    Route::post('auth/login', [AuthController::class, 'login'])
        ->middleware('throttle:login')
        ->name('auth.login');

    Route::get('languages', [LanguageController::class, 'index'])->name('languages.index');

    // Routes that require a valid Bearer token
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('auth/logout', [AuthController::class, 'logout'])->name('auth.logout');

        Route::get('me', [AccountController::class, 'show'])->name('me.show');
        Route::delete('me', [AccountController::class, 'destroy'])->name('me.destroy');
        Route::put('me/password', [AccountController::class, 'updatePassword'])->name('me.password.update');

        // CV sections
        Route::prefix('me')->name('me.')->group(function () {
            Route::get('profile', [ProfileController::class, 'show'])->name('profile.show');
            Route::put('profile', [ProfileController::class, 'update'])->name('profile.update');
            Route::post('profile/photo', [ProfilePhotoController::class, 'store'])->name('profile.photo.store');
            Route::delete('profile/photo', [ProfilePhotoController::class, 'destroy'])->name('profile.photo.destroy');

            Route::apiResource('educations', EducationController::class);

            Route::apiResource('work-experiences', WorkExperienceController::class);

            Route::apiResource('references', CvReferenceController::class);

            Route::apiResource('skills', SkillController::class);

            Route::apiResource('languages', UserLanguageController::class)->except('show');

            Route::apiResource('courses', CourseController::class);
            Route::post('courses/{course}/certificate', [CourseCertificateController::class, 'store'])->name('courses.certificate.store');
            Route::get('courses/{course}/certificate', [CourseCertificateController::class, 'show'])->name('courses.certificate.show');
            Route::delete('courses/{course}/certificate', [CourseCertificateController::class, 'destroy'])->name('courses.certificate.destroy');

            Route::get('cv', CvController::class)->name('cv.show');
            Route::get('cv/pdf', CvPdfController::class)->name('cv.pdf');
        });
    });
});
