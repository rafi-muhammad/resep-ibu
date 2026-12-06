<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Recipe extends Model
{
    protected $fillable = [
        'slug',
        'title',
        'excerpt',
        'story',
        'category_id',
        'author_id',
        'image_path',
        'prep_minutes',
        'cook_minutes',
        'servings',
        'difficulty',
        'status',
        'popularity',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function ingredientGroups(): HasMany
    {
        return $this->hasMany(RecipeIngredientGroup::class)->orderBy('position');
    }

    public function steps(): HasMany
    {
        return $this->hasMany(RecipeStep::class)->orderBy('position');
    }

    public function savedBy(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'saved_recipes')
            ->withPivot('created_at');
    }

    public function ratings(): HasMany
    {
        return $this->hasMany(Rating::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(RecipeComment::class);
    }

    /**
     * Menambahkan agregat rating (`ratings_avg_score`, `ratings_count`) ke query
     * agar setiap response resep selalu memuat `rating` dan `ratingCount`.
     */
    public function scopeWithRatingAggregates(Builder $query): Builder
    {
        return $query->withAvg('ratings', 'score')->withCount('ratings');
    }

    /**
     * Pencarian resep yang sama dengan mock frontend: judul, ringkasan,
     * cerita, judul grup bahan, dan nama bahan.
     */
    public function scopeSearch(Builder $query, string $term): Builder
    {
        $like = '%'.$term.'%';

        return $query->where(function (Builder $recipes) use ($like): void {
            $recipes->where('title', 'like', $like)
                ->orWhere('excerpt', 'like', $like)
                ->orWhere('story', 'like', $like)
                ->orWhereHas('ingredientGroups', function (Builder $groups) use ($like): void {
                    $groups->where('title', 'like', $like)
                        ->orWhereHas('ingredients', fn (Builder $ingredients) => $ingredients->where('item', 'like', $like));
                });
        });
    }

    /**
     * Memuat agregat rating untuk model yang sudah ada di memori.
     * Dipakai setelah create/update/delete agar response memuat angka terbaru.
     */
    public function loadRatingAggregates(): static
    {
        return $this->loadAvg('ratings', 'score')->loadCount('ratings');
    }

    /**
     * Memuat nilai rating pengguna yang sedang login untuk response detail.
     */
    public function loadViewerRating(?int $userId): static
    {
        $this->viewer_rating = $userId === null
            ? null
            : $this->ratings()->where('user_id', $userId)->value('score');

        return $this;
    }
}
