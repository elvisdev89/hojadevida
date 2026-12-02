<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreEducationRequest;
use App\Http\Requests\Api\V1\UpdateEducationRequest;
use App\Http\Resources\EducationResource;
use App\Models\Education;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class EducationController extends Controller
{
    /**
     * List the authenticated users education, current studies first.
     */
    public function index(#[CurrentUser] User $user): AnonymousResourceCollection
    {
        $educations = $user->educations()
            ->orderByDesc('is_current')
            ->orderByDesc('start_date')
            ->get();

        return EducationResource::collection($educations);
    }

    /**
     * Add education to the authenticated user's CV.
     */
    public function store(StoreEducationRequest $request, #[CurrentUser] User $user): EducationResource
    {
        $education = $user->educations()->create($request->validated());

        return new EducationResource($education);
    }

    /**
     * Show one education record of the authenticated user.
     */
    public function show(Education $education): EducationResource
    {
        Gate::authorize('view', $education);

        return new EducationResource($education);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateEducationRequest $request, Education $education): EducationResource
    {
        $education->update($request->validated());

        return new EducationResource($education);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Education $education): Response
    {
        Gate::authorize('delete', $education);
        $education->delete();

        return response()->noContent();
    }
}
