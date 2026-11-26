<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\ReferenceType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCvReferenceRequest extends FormRequest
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
            'full_name' => ['required', 'string', 'max:150'],
            'type' => ['required', Rule::enum(ReferenceType::class)],
            'company' => [
                'required_if:type,professional',
                'nullable',
                'string',
                'max:150',
            ],
            'position' => [
                'required_if:type,professional',
                'nullable',
                'string',
                'max:150'],
            'phone' => ['required', 'string', 'max:30', 'regex:/^\+?[0-9\s\-()]{7,}$/'],
            'email' => ['nullable', 'string', 'email', 'max:255'],
        ];
    }

    /**
     * Normalize the input before validating it.
     */
    protected function prepareForValidation(): void
    {
        $this->mergeIfMissing(['company' => null, 'position' => null, 'email' => null]);

        if (is_string($this->input('email'))) {
            $this->merge(['email' => mb_strtolower(trim($this->input('email')))]);
        }
    }
}
