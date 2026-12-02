<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\SkillCategory;
use App\Enums\SkillLevel;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSkillRequest extends FormRequest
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
    public function rules(#[CurrentUser] User $user): array
    {
        return [
            'name' => [
                'required', 'string', 'max:100',
                Rule::unique('skills')
                    ->where('user_id', $user->id)
                    ->ignore($this->route('skill')),
            ],
            'category' => [
                'required',
                Rule::enum(SkillCategory::class),
            ],
            'level' => [
                'required',
                Rule::enum(SkillLevel::class),
            ],
        ];
    }
}
