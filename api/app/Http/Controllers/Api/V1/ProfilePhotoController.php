<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreProfilePhotoRequest;
use App\Http\Resources\ProfileResource;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class ProfilePhotoController extends Controller
{
    public function store(StoreProfilePhotoRequest $request, #[CurrentUser] User $user): ProfileResource
    {
        // 404 if the user has not created the profile yet
        $profile = $user->profile()->firstOrFail();
        $oldPath = $profile->photo_path;

        $path = $request->file('photo')->store('photos', 'public');
        if ($path === false) {
            throw new RuntimeException('The profile photo could not be stored');
        }
        $profile->photo_path = $path;
        $profile->save();

        // Delete the old file only after the new one is saved
        if ($oldPath) {
            Storage::disk('public')->delete($oldPath);
        }

        return new ProfileResource($profile);
    }

    public function destroy(#[CurrentUser] User $user): Response
    {
        $profile = $user->profile()->firstOrFail();

        if ($profile->photo_path) {
            Storage::disk('public')->delete($profile->photo_path);
            $profile->photo_path = null;
            $profile->save();
        }

        return response()->noContent();
    }
}
