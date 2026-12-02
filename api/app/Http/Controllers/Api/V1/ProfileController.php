<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\UpdateProfileRequest;
use App\Http\Resources\ProfileResource;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\JsonResponse;

class ProfileController extends Controller
{
    /**
     * Show the authenticated user's profile, or null if it was not filled in yet.
     */
    public function show(#[CurrentUser] User $user): JsonResponse
    {
        $profile = $user->profile;

        return response()->json([
            'data' => $profile ? new ProfileResource($profile) : null,
        ]);
    }

    /**
     * Create or replace the authenticated user's profile.
     */
    public function update(UpdateProfileRequest $request, #[CurrentUser] User $user): JsonResponse
    {
        $profile = $user->profile()->updateOrCreate([], $request->validated());

        return (new ProfileResource($profile))
            ->response()
            ->setStatusCode($profile->wasRecentlyCreated ? 201 : 200);
    }
}
