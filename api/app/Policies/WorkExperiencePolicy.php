<?php

namespace App\Policies;

use App\Models\User;
use App\Models\WorkExperience;
use Illuminate\Auth\Access\Response;

class WorkExperiencePolicy
{
    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, WorkExperience $workExperience): Response
    {
        return $this->owns($user, $workExperience);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, WorkExperience $workExperience): Response
    {
        return $this->owns($user, $workExperience);
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, WorkExperience $workExperience): Response
    {
        return $this->owns($user, $workExperience);
    }

    /**
     * Records of other users respond 404 insted of 403
     * so the API does not reveal that the id exist.
     */
    private function owns(User $user, WorkExperience $workExperience): Response
    {
        return $user->id === $workExperience->user_id
            ? Response::allow()
            : Response::denyAsNotFound();
    }
}
