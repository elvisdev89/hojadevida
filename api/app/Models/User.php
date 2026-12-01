<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['email', 'password'])]
#[Hidden(['password'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Get the user's personal information.
     *
     * @return HasOne<Profile, $this>
     */
    public function profile(): HasOne
    {
        return $this->hasOne(Profile::class);
    }

    /**
     * Get the user's education records.
     *
     * @return HasMany<Education, $this>
     */
    public function educations(): HasMany
    {
        return $this->hasMany(Education::class);
    }

    /**
     * Get the user's work experiences.
     *
     * @return HasMany<WorkExperience, $this>
     */
    public function workExperiences(): HasMany
    {
        return $this->hasMany(WorkExperience::class);
    }

    /**
     * Get the user's personal and professional references.
     *
     * @return HasMany<CvReference, $this>
     */
    public function cvReferences(): HasMany
    {
        return $this->hasMany(CvReference::class);
    }

    /**
     * Get the user's skills.
     *
     * @return HasMany<Skill, $this>
     */
    public function skills(): HasMany
    {
        return $this->hasMany(Skill::class);
    }

    /**
     * Get the user's courses and certifications.
     *
     * @return HasMany<Course, $this>
     */
    public function courses(): HasMany
    {
        return $this->hasMany(Course::class);
    }

    /**
     * Get the languages the user speaks, with level and certification.
     *
     * @return BelongsToMany<Language, $this, LanguageUser>
     */
    public function languages(): BelongsToMany
    {
        return $this->belongsToMany(Language::class)
            ->using(LanguageUser::class)
            ->withPivot(['level', 'certification'])
            ->withTimestamps();
    }

    /**
     * Load every CV section, each one with the same order as its own endpoint.
     */
    public function loadCv(): static
    {
        return $this->load([
            'profile',
            'educations' => fn ($query) => $query->orderByDesc('is_current')->orderByDesc('start_date'),
            'workExperiences' => fn ($query) => $query->orderByDesc('is_current')->orderByDesc('start_date'),
            'cvReferences' => fn ($query) => $query->orderByDesc('type')->orderBy('full_name'),
            'skills' => fn ($query) => $query->orderBy('category')->orderBy('name'),
            'languages' => fn ($query) => $query->orderBy('name'),
            'courses' => fn ($query) => $query->orderByDesc('completed_at'),
        ]);
    }
}
