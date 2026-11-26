<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\EducationLevel;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEducationRequest extends FormRequest
{
    /**
     * Any authenticated user may add education to their own CV.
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
            'institution' => ['required', 'string', 'max:150'],
            'title' => ['required', 'string', 'max:150'],
            'level' => ['required', Rule::enum(EducationLevel::class)],
            'start_date' => ['required', Rule::date()->format('Y-m-d')->todayOrBefore()],
            'is_current' => ['required', 'boolean'],
            'end_date' => [
                'nullable',
                'required_if_declined:is_current',
                'prohibited_if_accepted:is_current',
                Rule::date()->format('Y-m-d')->todayOrBefore(),
                'after_or_equal:start_date',
            ],
            'description' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * PUT replace the whole record: omitted optional fields become null.
     */
    protected function prepareForValidation(): void
    {
        $this->mergeIfMissing(['end_date' => null, 'description' => null]);
    }
}
