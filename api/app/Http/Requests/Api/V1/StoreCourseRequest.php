<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCourseRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'institution' => ['required', 'string', 'max:150'],
            'completed_at' => ['required', Rule::date()->format('Y-m-d')->todayOrBefore()],
            'expires_at' => ['nullable', Rule::date()->format('Y-m-d')->after('completed_at')],
        ];
    }

    /**
     * PUT replace the whole record: omitted optional fields become null.
     */
    protected function prepareForValidation(): void
    {
        $this->mergeIfMissing(['expires_at' => null]);
    }
}
