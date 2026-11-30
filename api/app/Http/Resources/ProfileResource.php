<?php

namespace App\Http\Resources;

use App\Models\Profile;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

/**
 * @mixin Profile
 */
class ProfileResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'identification_type' => $this->identification_type,
            'identification_number' => $this->identification_number,
            'birth_date' => $this->birth_date->toDateString(),
            'phone' => $this->phone,
            'address' => $this->address,
            'city' => $this->city,
            'summary' => $this->summary,
            'updated_at' => $this->updated_at,
            'photo_url' => $this->photo_path ? Storage::disk('public')->url($this->photo_path) : null,
        ];
    }
}
