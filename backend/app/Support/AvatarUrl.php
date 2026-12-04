<?php

namespace App\Support;

use App\Enums\AvatarPreset;
use Illuminate\Support\Facades\Storage;

final class AvatarUrl
{
    /**
     * Mengubah nilai `avatar_path` tersimpan menjadi URL yang siap dipakai frontend.
     * Nilai preset diawali `/`, hasil upload disimpan relatif pada disk `public`.
     */
    public static function from(?string $path): string
    {
        if ($path === null || $path === '') {
            return AvatarPreset::Default->value;
        }

        if (self::isAbsolute($path)) {
            return $path;
        }

        return Storage::disk('public')->url($path);
    }

    public static function isStored(?string $path): bool
    {
        return is_string($path) && $path !== '' && ! self::isAbsolute($path);
    }

    private static function isAbsolute(string $path): bool
    {
        return str_starts_with($path, '/')
            || str_starts_with($path, 'http://')
            || str_starts_with($path, 'https://');
    }
}
