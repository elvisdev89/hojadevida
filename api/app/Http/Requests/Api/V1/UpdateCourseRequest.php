<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Support\Facades\Gate;

class UpdateCourseRequest extends StoreCourseRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        Gate::authorize('update', $this->route('course'));

        return true;
    }
}
