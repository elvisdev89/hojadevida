<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreUserLanguageRequest;
use App\Http\Requests\Api\V1\UpdateUserLanguageRequest;
use App\Http\Resources\UserLanguageResource;
use App\Models\Language;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Arr;

class UserLanguageController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $languages = $request->user()->languages()
            ->orderBy('name')
            ->get();

        return UserLanguageResource::collection($languages);
    }

    public function store(StoreUserLanguageRequest $request): JsonResponse
    {
        $data = $request->validated();
        $request->user()->languages()->attach($data['language_id'], Arr::except($data, 'language_id'));

        $language = $request->user()->languages()->findOrFail($data['language_id']);

        return (new UserLanguageResource($language))->response()->setStatusCode(201);
    }

    public function update(UpdateUserLanguageRequest $request, Language $language): UserLanguageResource
    {
        $request->user()->languages()->updateExistingPivot($language->id, $request->validated());

        return new UserLanguageResource($request->user()->languages()->findOrFail($language->id));
    }

    public function destroy(Request $request, Language $language): Response
    {
        $request->user()->languages()->findOrFail($language->id);
        $request->user()->languages()->detach($language->id);

        return response()->noContent();
    }
}
