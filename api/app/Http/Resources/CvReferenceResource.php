<?php

namespace App\Http\Resources;

use App\Models\CvReference;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin CvReference
 */
class CvReferenceResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'full_name' => $this->full_name,
            'type' => $this->type,
            'company' => $this->company,
            'position' => $this->position,
            'phone' => $this->phone,
            'email' => $this->email,
        ];
    }
}
