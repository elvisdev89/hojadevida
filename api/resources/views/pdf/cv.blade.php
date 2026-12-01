@php($profile = $user->profile)
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>{{ $profile->first_name }} {{ $profile->last_name }}</title>
    <style>
        @page { margin: 1.8cm; }
        /* DejaVu Sans ships with dompdf and covers accents (é, ñ) and many alphabets */
        body { font-family: "DejaVu Sans", sans-serif; font-size: 10pt; color: #222; line-height: 1.4; }
        h1 { font-size: 20pt; margin: 0; }
        h2 { font-size: 11pt; text-transform: uppercase; color: #1f4e79;
             border-bottom: 1px solid #1f4e79; padding-bottom: 2pt; margin: 14pt 0 6pt; }
        p { margin: 2pt 0; }
        .muted { color: #666; }
        .entry { margin-bottom: 8pt; page-break-inside: avoid; }
        /* dompdf has no flexbox: a table puts the title and the dates on the same line */
        table { width: 100%; border-collapse: collapse; }
        td { vertical-align: top; padding: 0; }
        .title { font-weight: bold; }
        .date { width: 32%; text-align: right; color: #666; }
        .photo { width: 3cm; text-align: right; }
        .photo img { width: 2.6cm; }
    </style>
</head>
<body>
    <table><tr>
        <td>
            <h1>{{ $profile->first_name }} {{ $profile->last_name }}</h1>
            <p class="muted">
                {{ $user->email }} · {{ $profile->phone }} · {{ $profile->city }}@if ($profile->address) · {{ $profile->address }}@endif
            </p>
        </td>
        @if ($photo)
            <td class="photo"><img src="{{ $photo }}" alt=""></td>
        @endif
    </tr></table>

    @if ($profile->summary)
        <h2>Profile</h2>
        <p>{!! nl2br(e($profile->summary)) !!}</p>
    @endif

    @if ($user->workExperiences->isNotEmpty())
        <h2>Work experience</h2>
        @foreach ($user->workExperiences as $experience)
            <div class="entry">
                <table><tr>
                    <td class="title">{{ $experience->position }} · {{ $experience->company }}</td>
                    <td class="date">{{ $experience->start_date->format('M Y') }} – {{ $experience->is_current ? 'Present' : $experience->end_date?->format('M Y') }}</td>
                </tr></table>
                <p>{!! nl2br(e($experience->responsibilities)) !!}</p>
                @if ($experience->achievements)
                    <p><em>Achievements:</em> {!! nl2br(e($experience->achievements)) !!}</p>
                @endif
            </div>
        @endforeach
    @endif

    @if ($user->educations->isNotEmpty())
        <h2>Education</h2>
        @foreach ($user->educations as $education)
            <div class="entry">
                <table><tr>
                    <td class="title">{{ $education->title }} · {{ $education->institution }}</td>
                    <td class="date">{{ $education->start_date->format('M Y') }} – {{ $education->is_current ? 'Present' : $education->end_date?->format('M Y') }}</td>
                </tr></table>
                <p class="muted">{{ $education->level->label() }}</p>
                @if ($education->description)
                    <p>{!! nl2br(e($education->description)) !!}</p>
                @endif
            </div>
        @endforeach
    @endif

    @if ($user->courses->isNotEmpty())
        <h2>Courses and certifications</h2>
        @foreach ($user->courses as $course)
            <div class="entry">
                <table><tr>
                    <td class="title">{{ $course->name }} · {{ $course->institution }}</td>
                    <td class="date">
                        {{ $course->completed_at->format('M Y') }}@if ($course->expires_at) (expires {{ $course->expires_at->format('M Y') }})@endif
                    </td>
                </tr></table>
            </div>
        @endforeach
    @endif

    @if ($user->skills->isNotEmpty())
        <h2>Skills</h2>
        @foreach ($user->skills->groupBy(fn ($skill) => $skill->category->value) as $skills)
            <p>
                <strong>{{ $skills->first()->category->label() }}:</strong>
                {{ $skills->map(fn ($skill) => $skill->name.' ('.$skill->level->label().')')->join(', ') }}
            </p>
        @endforeach
    @endif

    @if ($user->languages->isNotEmpty())
        <h2>Languages</h2>
        @foreach ($user->languages as $language)
            <p>
                <strong>{{ $language->name }}:</strong> {{ $language->pivot->level->label() }}@if ($language->pivot->certification) · {{ $language->pivot->certification }}@endif
            </p>
        @endforeach
    @endif

    @if ($user->cvReferences->isNotEmpty())
        <h2>References</h2>
        @foreach ($user->cvReferences as $reference)
            <div class="entry">
                <p class="title">{{ $reference->full_name }}</p>
                @if ($reference->company)
                    <p>{{ $reference->position }} · {{ $reference->company }}</p>
                @endif
                <p class="muted">{{ $reference->phone }}@if ($reference->email) · {{ $reference->email }}@endif</p>
            </div>
        @endforeach
    @endif
</body>
</html>