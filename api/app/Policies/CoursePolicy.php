<?php

namespace App\Policies;

use App\Models\Course;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class CoursePolicy
{
    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Course $course): Response
    {
        return $this->owns($user, $course);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Course $course): Response
    {
        return $this->owns($user, $course);
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Course $course): Response
    {
        return $this->owns($user, $course);
    }

    /**
     * Records of other users respond 404 insted of 403
     * so the API does not reveal that the id exist.
     */
    private function owns(User $user, Course $course): Response
    {
        return $user->id === $course->user_id
            ? Response::allow()
            : Response::denyAsNotFound();
    }
}
