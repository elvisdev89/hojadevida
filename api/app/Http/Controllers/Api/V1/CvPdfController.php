<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CvPdfController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(#[CurrentUser] User $user): Response
    {
        $user = $user->loadCv();

        // A CV without a name makes no sense: the profile must exist first
        abort_if($user->profile == null, 404);

        $filename = Str::slug($user->profile->first_name.' '.$user->profile->last_name).'-cv.pdf';

        return Pdf::loadView('pdf.cv', [
            'user' => $user,
            'photo' => $this->photoDataUri($user->profile->photo_path),
        ])->download($filename);
    }

    /**
     * Embed the photo in the HTML as a data URI, so dompdf does not need remote access
     * (enable_remote stays false) and it works with any disk.
     */
    private function photoDataUri(?string $path): ?string
    {
        if ($path === null) {
            return null;
        }

        $disk = Storage::disk('public');
        $contents = $disk->get($path);

        // The file is missing on disk: generate the PDF without the photo instead of failing
        if ($contents === null) {
            return null;
        }

        return 'data:'.$disk->mimeType($path).';base64,'.base64_encode($contents);
    }
}
