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
        return new CvResource($request->user()->loadCv());
    }
}
