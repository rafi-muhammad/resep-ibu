<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AboutContentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'title' => $this->title,
            'intro' => $this->intro,
            'story' => array_values($this->story ?? []),
            'values' => array_values($this->values ?? []),
        ];
    }
}
