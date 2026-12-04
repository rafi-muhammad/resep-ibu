<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ContactMessageResource extends JsonResource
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
            'topic' => $this->topic,
            'subject' => $this->subject,
            'message' => $this->message,
            'read' => $this->read_at !== null,
            'createdAt' => $this->created_at->toIso8601String(),
        ];
    }
}
