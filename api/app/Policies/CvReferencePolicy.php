<?php

namespace App\Policies;

use App\Models\CvReference;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class CvReferencePolicy
{
    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, CvReference $cvReference): Response
    {
        return $this->owns($user, $cvReference);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, CvReference $cvReference): Response
    {
        return $this->owns($user, $cvReference);
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, CvReference $cvReference): Response
    {
        return $this->owns($user, $cvReference);
    }

    /**
     * Records of other users respond 404 insted of 403
     * so the API does not reveal that the id exist.
     */
    private function owns(User $user, CvReference $reference): Response
    {
        return $user->id === $reference->user_id
            ? Response::allow()
            : Response::denyAsNotFound();
    }
}
