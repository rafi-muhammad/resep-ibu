<?php

namespace App\Http\Resources;

use App\Enums\AvatarPreset;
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
            'avatar' => $this->avatar_path ?? AvatarPreset::Default->value,
        ];
    }
}
