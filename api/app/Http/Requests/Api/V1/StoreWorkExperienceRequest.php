<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreWorkExperienceRequest extends FormRequest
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
            'company' => ['required', 'string', 'max:150'],
            'position' => ['required', 'string', 'max:150'],
            'start_date' => ['required', Rule::date()->format('Y-m-d')->todayOrBefore()],
            'is_current' => ['required', 'boolean'],
            'end_date' => [
                'nullable',
                'required_if_declined:is_current',
                'prohibited_if_accepted:is_current',
                Rule::date()->format('Y-m-d')->todayOrBefore(),
                'after_or_equal:start_date',
            ],
            'responsibilities' => ['required', 'string', 'max:2000'],
            'achievements' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * PUT replaces the whole record: omitted optional fields become null.
     */
    protected function prepareForValidation(): void
    {
        $this->mergeIfMissing(['end_date' => null, 'achievements' => null]);
    }
}
