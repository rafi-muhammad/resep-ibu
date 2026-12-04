<?php

namespace App\Http\Requests\PublicApi;

use Illuminate\Validation\Rule;

class RecipeIndexRequest extends PublicPaginationRequest
{
    protected function prepareForValidation(): void
    {
        $normalized = [];

        foreach (['q', 'category'] as $field) {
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
            'category' => ['sometimes', 'nullable', 'string', 'max:120'],
            'sort' => ['sometimes', Rule::in(['terbaru', 'populer', 'az'])],
        ]);
    }
}
