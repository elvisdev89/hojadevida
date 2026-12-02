<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreCvReferenceRequest;
use App\Http\Requests\Api\V1\UpdateCvReferenceRequest;
use App\Http\Resources\CvReferenceResource;
use App\Models\CvReference;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class CvReferenceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(#[CurrentUser] User $user): AnonymousResourceCollection
    {
        $references = $user->cvReferences()
            ->orderBy('type', 'desc')
            ->orderBy('full_name')
            ->get();

        return CvReferenceResource::collection($references);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCvReferenceRequest $request, #[CurrentUser] User $user): CvReferenceResource
    {
        $reference = $user->cvReferences()->create($request->validated());

        return new CvReferenceResource($reference);
    }

    /**
     * Display the specified resource.
     */
    public function show(CvReference $reference): CvReferenceResource
    {
        Gate::authorize('view', $reference);

        return new CvReferenceResource($reference);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateCvReferenceRequest $request, CvReference $reference): CvReferenceResource
    {
        $reference->update($request->validated());

        return new CvReferenceResource($reference);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(CvReference $reference): Response
    {
        Gate::authorize('delete', $reference);
        $reference->delete();

        return response()->noContent();
    }
}
