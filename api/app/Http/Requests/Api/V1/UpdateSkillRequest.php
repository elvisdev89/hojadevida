<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Support\Facades\Gate;

class UpdateSkillRequest extends StoreSkillRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        Gate::authorize('update', $this->route('skill'));

        return true;
    }
}
