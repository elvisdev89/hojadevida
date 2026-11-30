<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\CvResource;
use Illuminate\Http\Request;

class CvController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request): CvResource
    {
        $user = $request->user()->load([
            'profile',
            'educations' => fn ($query) => $query->orderByDesc('is_current')->orderByDesc('start_date'),
            'workExperiences' => fn ($query) => $query->orderByDesc('is_current')->orderByDesc('start_date'),
            'cvReferences' => fn ($query) => $query->orderByDesc('type')->orderBy('full_name'),
            'skills' => fn ($query) => $query->orderBy('category')->orderBy('name'),
            'languages' => fn ($query) => $query->orderBy('name'),
            'courses' => fn ($query) => $query->orderByDesc('completed_at'),
        ]);

        return new CvResource($user);
    }
}
