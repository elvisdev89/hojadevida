<?php

namespace App\Models;

use Database\Factories\LanguageFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\WithoutTimestamps;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Catalog of ISO 639-1 languages, loaded by a seeder.
 *
 * @property-read LanguageUser $pivot Only present when loaded through User::languages().
 */
#[WithoutTimestamps]
#[Fillable(['code', 'name'])]
class Language extends Model
{
    /** @use HasFactory<LanguageFactory> */
    use HasFactory;
}
