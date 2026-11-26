<?php

namespace App\Policies;

use App\Models\Education;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class EducationPolicy
{
    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Education $education): Response
    {
        return $this->owns($user, $education);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Education $education): Response
    {
        return $this->owns($user, $education);
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Education $education): Response
    {
        return $this->owns($user, $education);
    }

    /**
     * Records of other users respond 404 insted of 403
     * so the API does not reveal that the id exist.
     */
    private function owns(User $user, Education $education): Response
    {
        return $user->id === $education->user_id
            ? Response::allow()
            : Response::denyAsNotFound();
    }
}
