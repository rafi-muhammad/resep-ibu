<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class RecipeResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'excerpt' => $this->excerpt,
            'story' => $this->story ?? '',
            'categoryId' => (string) $this->category_id,
            'authorId' => (string) $this->author_id,
            'image' => $this->imagePath(),
            'prepMinutes' => (int) $this->prep_minutes,
            'cookMinutes' => (int) $this->cook_minutes,
            'servings' => (int) $this->servings,
            'difficulty' => $this->difficulty,
            'ingredients' => $this->ingredientGroups->map(function ($group): array {
                $items = [
                    'items' => $group->ingredients->pluck('item')->all(),
                ];

                if ($group->title !== null) {
                    $items = ['title' => $group->title] + $items;
                }

                return $items;
            })->all(),
            'steps' => $this->steps->pluck('body')->all(),
            'status' => $this->status,
            'popularity' => (int) $this->popularity,
            'rating' => round((float) ($this->ratings_avg_score ?? 0), 1),
            'ratingCount' => (int) ($this->ratings_count ?? 0),
            'viewerRating' => $this->viewer_rating === null ? null : (int) $this->viewer_rating,
            'publishedAt' => ($this->published_at ?? $this->created_at)->toIso8601String(),
        ];
    }

    private function imagePath(): string
    {
        if ($this->image_path === null) {
            return "/media/recipes/{$this->slug}.webp";
        }

        return str_starts_with($this->image_path, '/')
            ? $this->image_path
            : Storage::disk('public')->url($this->image_path);
    }
}
