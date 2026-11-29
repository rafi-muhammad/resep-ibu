<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RecipeIngredient extends Model
{
    protected $fillable = [
        'ingredient_group_id',
        'item',
        'position',
    ];

    public function group(): BelongsTo
    {
        return $this->belongsTo(RecipeIngredientGroup::class, 'ingredient_group_id');
    }
}
