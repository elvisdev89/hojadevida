<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\IdentificationType;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfileRequest extends FormRequest
{
    public const MIN_AGE = 16;

    public const MAX_AGE = 100;

    /**
     * The profile always belongs to the authenticated user.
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
    public function rules(#[CurrentUser] User $user): array
    {
        return [
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'identification_type' => ['required', Rule::enum(IdentificationType::class)],
            'identification_number' => [
                'required',
                'string',
                'alpha_num:ascii',
                'max:30',
                // Unique per document type, ignoring the user's own profile.
                Rule::unique('profiles')
                    ->where('identification_type', $this->input('identification_type'))
                    ->ignore($user->id, 'user_id'),
            ],
            'birth_date' => [
                'required',
                Rule::date()->format('Y-m-d')->betweenOrEqual(
                    today()->subYears(self::MAX_AGE),
                    today()->subYears(self::MIN_AGE),
                ),
            ],
            'phone' => ['required', 'string', 'max:30', 'regex:/^\+?[0-9\s\-()]{7,}$/'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:100'],
            'summary' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * Normalize the input before validating it.
     */
    protected function prepareForValidation(): void
    {
        // PUT replaces the whole profile: omitted optional fields become null.
        $this->mergeIfMissing(['address' => null, 'summary' => null]);

        // "1.020.304.050" and "1 020 304 050" are the same document.
        if (is_string($this->input('identification_number'))) {
            $this->merge([
                'identification_number' => strtoupper(str_replace(['.', ' ', '-'], '', $this->input('identification_number'))),
            ]);
        }
    }
}
