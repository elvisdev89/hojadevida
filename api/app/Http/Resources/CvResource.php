<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class CvResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'email' => $this->email,
            'profile' => $this->profile ? new ProfileResource($this->profile) : null,
            'educations' => EducationResource::collection($this->educations),
            'work_experiences' => WorkExperienceResource::collection($this->workExperiences),
            'references' => CvReferenceResource::collection($this->cvReferences),
            'skills' => SkillResource::collection($this->skills),
            'languages' => UserLanguageResource::collection($this->languages),
            'courses' => CourseResource::collection($this->courses),
        ];
    }
}
