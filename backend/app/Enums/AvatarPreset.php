<?php

namespace App\Enums;

enum AvatarPreset: string
{
    case Default = '/media/avatars/default.webp';
    case PresetOne = '/media/avatars/preset-1.webp';
    case PresetTwo = '/media/avatars/preset-2.webp';
    case PresetThree = '/media/avatars/preset-3.webp';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
