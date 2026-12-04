<?php

namespace App\Http\Requests\AdminApi;

use Illuminate\Validation\Rule;

class AdminRecipeIndexRequest extends AdminPaginationRequest
{
    protected function prepareForValidation(): void
    {
        $normalized = [];

        foreach (['q', 'status', 'category'] as $field) {
            $value = $this->input($field);

            if (is_string($value)) {
                $normalized[$field] = trim($value);
            }
        }

        $this->merge($normalized);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return array_merge(parent::rules(), [
            'q' => ['sometimes', 'nullable', 'string', 'max:100'],
            'status' => ['sometimes', 'nullable', Rule::in(['all', 'active', 'inactive', 'draft'])],
            'category' => ['sometimes', 'nullable', 'string', 'max:120'],
        ]);
    }
}
