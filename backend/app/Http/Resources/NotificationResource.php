<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->data['event'] ?? class_basename($this->type),
            'title' => $this->data['title'] ?? 'Drive Assist update',
            'message' => $this->data['message'] ?? '',
            'metadata' => $this->data['metadata'] ?? [],
            'url' => $this->data['url'] ?? null,
            'read_at' => $this->read_at?->toIso8601String(),
            'is_read' => $this->read_at !== null,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
