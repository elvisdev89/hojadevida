<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\CvResource;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;

class CvController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(#[CurrentUser] User $user): CvResource
    {
        return new CvResource($user->loadCv());
    }
}
