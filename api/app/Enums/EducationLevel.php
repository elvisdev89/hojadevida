<?php

namespace App\Enums;

enum EducationLevel: string
{
    case HighSchool = 'high_school';
    case Technical = 'technical';
    case Technologist = 'technologist';
    case Undergraduate = 'undergraduate';
    case Specialization = 'specialization';
    case Master = 'master';
    case Doctorate = 'doctorate';

    public function label(): string
    {
        return match ($this) {
            self::HighSchool => 'High school',
            self::Technical => 'Technical degree',
            self::Technologist => 'Technologist degree',
            self::Undergraduate => "Bachelor's degree",
            self::Specialization => 'Specialization',
            self::Master => "Master's degree",
            self::Doctorate => 'Doctorate',
        };
    }
}
