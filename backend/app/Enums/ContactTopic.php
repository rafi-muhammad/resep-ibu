<?php

namespace App\Enums;

enum ContactTopic: string
{
    case RecipeQuestion = 'pertanyaan-resep';
    case FeatureSuggestion = 'saran-fitur';
    case BugReport = 'laporan-kesalahan';
    case Partnership = 'kerja-sama';
    case Other = 'lainnya';

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
