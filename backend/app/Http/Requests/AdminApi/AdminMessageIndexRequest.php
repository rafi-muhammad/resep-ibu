<?php

namespace App\Http\Requests\AdminApi;

use Illuminate\Validation\Rule;

class AdminMessageIndexRequest extends AdminPaginationRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return array_merge(parent::rules(), [
            'read' => ['sometimes', Rule::in(['all', 'read', 'unread'])],
        ]);
    }
}
