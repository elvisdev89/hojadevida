<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\LanguageLevel;
use App\Models\Language;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserLanguageRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(#[CurrentUser] User $user): bool
    {
        $language = $this->route('language');

        // Route model binding already turned {language} into a Language: this check lets Larastan know it
        if (! $language instanceof Language) {
            return false;
        }

        // 404 if the user does not speak this language (same behaviour as the other CV sections)
        $user->languages()->findOrFail($language->id);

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
            'level' => ['required', Rule::enum(LanguageLevel::class)],
            'certification' => ['nullable', 'string', 'max:100'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->mergeIfMissing(['certification' => null]);
    }
}
