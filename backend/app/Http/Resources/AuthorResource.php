<?php

namespace App\Http\Resources;

use App\Enums\AvatarPreset;
use App\Support\AvatarUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AuthorResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'name' => $this->name,
            'avatar' => AvatarUrl::from($this->avatar_path ?? AvatarPreset::Default->value),
        ];
    }
}
