<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Support\Facades\Gate;

class UpdateWorkExperienceRequest extends StoreWorkExperienceRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        Gate::authorize('update', $this->route('work_experience'));

        return true;
    }
}
