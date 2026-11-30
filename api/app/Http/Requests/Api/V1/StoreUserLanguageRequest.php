<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\LanguageLevel;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreUserLanguageRequest extends FormRequest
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
            'language_id' => [
                'required', 'integer',
                Rule::exists('languages', 'id'),
                Rule::unique('language_user')->where('user_id', $this->user()->id),
            ],
            'level' => ['required', Rule::enum(LanguageLevel::class)],
            'certification' => ['nullable', 'string', 'max:100'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->mergeIfMissing(['certification' => null]);
    }
}
