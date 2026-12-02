<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreWorkExperienceRequest;
use App\Http\Requests\Api\V1\UpdateWorkExperienceRequest;
use App\Http\Resources\WorkExperienceResource;
use App\Models\User;
use App\Models\WorkExperience;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class WorkExperienceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(#[CurrentUser] User $user): AnonymousResourceCollection
    {
        $experiences = $user->workExperiences()
            ->orderByDesc('is_current')
            ->orderByDesc('start_date')
            ->get();

        return WorkExperienceResource::collection($experiences);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreWorkExperienceRequest $request, #[CurrentUser] User $user): WorkExperienceResource
    {
        $workExperience = $user->workExperiences()->create($request->validated());

        return new WorkExperienceResource($workExperience);
    }

    /**
     * Display the specified resource.
     */
    public function show(WorkExperience $workExperience): WorkExperienceResource
    {
        Gate::authorize('view', $workExperience);

        return new WorkExperienceResource($workExperience);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateWorkExperienceRequest $request, WorkExperience $workExperience): WorkExperienceResource
    {
        $workExperience->update($request->validated());

        return new WorkExperienceResource($workExperience);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(WorkExperience $workExperience): Response
    {
        Gate::authorize('delete', $workExperience);
        $workExperience->delete();

        return response()->noContent();
    }
}
