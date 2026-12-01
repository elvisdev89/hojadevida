<?php

namespace App\Enums;

enum SkillCategory: string
{
    case Technical = 'technical';
    case Soft = 'soft';
    case Tool = 'tool';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Technical => 'Technical',
            self::Soft => 'Soft skills',
            self::Tool => 'Tools',
            self::Other => 'Other',
        };
    }
}
