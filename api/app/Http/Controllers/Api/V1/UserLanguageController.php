<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreUserLanguageRequest;
use App\Http\Requests\Api\V1\UpdateUserLanguageRequest;
use App\Http\Resources\UserLanguageResource;
use App\Models\Language;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Arr;

class UserLanguageController extends Controller
{
    public function index(#[CurrentUser] User $user): AnonymousResourceCollection
    {
        $languages = $user->languages()
            ->orderBy('name')
            ->get();

        return UserLanguageResource::collection($languages);
    }

    public function store(StoreUserLanguageRequest $request, #[CurrentUser] User $user): JsonResponse
    {
        $data = $request->validated();
        $user->languages()->attach($data['language_id'], Arr::except($data, 'language_id'));

        $language = $user->languages()->findOrFail($data['language_id']);

        return (new UserLanguageResource($language))->response()->setStatusCode(201);
    }

    public function update(UpdateUserLanguageRequest $request, #[CurrentUser] User $user, Language $language): UserLanguageResource
    {
        $user->languages()->updateExistingPivot($language->id, $request->validated());

        return new UserLanguageResource($user->languages()->findOrFail($language->id));
    }

    public function destroy(#[CurrentUser] User $user, Language $language): Response
    {
        $user->languages()->findOrFail($language->id);
        $user->languages()->detach($language->id);

        return response()->noContent();
    }
}
