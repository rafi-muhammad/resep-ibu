<?php

namespace App\Http\Requests\AdminApi;

use Illuminate\Validation\Rule;

class AdminCommentIndexRequest extends AdminPaginationRequest
{
    protected function prepareForValidation(): void
    {
        foreach (['q', 'status'] as $field) {
            $value = $this->input($field);

            if (is_string($value)) {
                $this->merge([$field => trim($value)]);
            }
        }
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return array_merge(parent::rules(), [
            'q' => ['sometimes', 'nullable', 'string', 'max:100'],
            'status' => ['sometimes', 'nullable', Rule::in(['all', 'visible', 'hidden'])],
        ]);
    }
}
