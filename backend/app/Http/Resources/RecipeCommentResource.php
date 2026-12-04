<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RecipeCommentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'recipeId' => (string) $this->recipe_id,
            'authorId' => (string) $this->user_id,
            'author' => new AuthorResource($this->whenLoaded('user')),
            'body' => $this->body,
            'status' => $this->status,
            'createdAt' => $this->created_at->toIso8601String(),
            'updatedAt' => $this->updated_at->toIso8601String(),
            'recipe' => $this->whenLoaded('recipe', fn (): array => [
                'id' => (string) $this->recipe->id,
                'slug' => $this->recipe->slug,
                'title' => $this->recipe->title,
            ]),
        ];
    }
}
