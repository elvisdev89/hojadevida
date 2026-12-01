<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreCourseCertificateRequest;
use App\Http\Resources\CourseResource;
use App\Models\Course;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CourseCertificateController extends Controller
{
    public function store(StoreCourseCertificateRequest $request, Course $course): CourseResource
    {
        $oldPath = $course->certificate_path;

        $path = $request->file('certificate')->store('certificates', 'local');
        if ($path === false) {
            throw new RuntimeException('The file could not be stored.');
        }
        $course->certificate_path = $path;
        $course->save();

        if ($oldPath) {
            Storage::disk('local')->delete($oldPath);
        }

        return new CourseResource($course);
    }

    public function show(Course $course): StreamedResponse
    {
        Gate::authorize('view', $course);
        abort_if($course->certificate_path === null, 404);

        // Friendly download name: "aws-certified-developer.pdf" instead of the random file name
        $extension = pathinfo($course->certificate_path, PATHINFO_EXTENSION);

        return Storage::disk('local')->download($course->certificate_path, Str::slug($course->name).'.'.$extension);
    }

    public function destroy(Course $course): Response
    {
        Gate::authorize('update', $course);
        if ($course->certificate_path) {
            Storage::disk('local')->delete($course->certificate_path);
            $course->certificate_path = null;
            $course->save();
        }

        return response()->noContent();
    }
}
