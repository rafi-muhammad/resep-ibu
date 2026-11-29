<?php

namespace App\Http\Resources;

use App\Enums\AvatarPreset;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'bio' => $this->bio ?? '',
            'avatar' => $this->avatar_path ?? AvatarPreset::Default->value,
            'status' => $this->status,
            'joinedAt' => $this->created_at->toIso8601String(),
        ];
    }
}
