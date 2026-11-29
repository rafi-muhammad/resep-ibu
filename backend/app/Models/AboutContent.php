<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AboutContent extends Model
{
    public $incrementing = false;

    protected $keyType = 'int';

    protected $fillable = [
        'id',
        'title',
        'intro',
        'story',
        'values',
    ];

    protected function casts(): array
    {
        return [
            'story' => 'array',
            'values' => 'array',
        ];
    }
}
