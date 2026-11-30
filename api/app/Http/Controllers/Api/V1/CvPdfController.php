<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

class CvPdfController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request): Response
    {
        $user = $request->user()->loadCv();

        // A CV without a name makes no sense: the profile must exist first
        abort_if($user->profile == null, 404);

        $filename = Str::slug($user->profile->first_name.' '.$user->profile->last_name).'-cv.pdf';

        return Pdf::loadView('pdf.cv', ['user' => $user])->download($filename);
    }
}
