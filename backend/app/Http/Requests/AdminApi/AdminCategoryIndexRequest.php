<?php

namespace App\Http\Requests\AdminApi;

use Illuminate\Validation\Rule;

class AdminCategoryIndexRequest extends AdminPaginationRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge([
            'q' => is_string($this->input('q')) ? trim($this->input('q')) : $this->input('q'),
            'status' => is_string($this->input('status')) ? trim($this->input('status')) : $this->input('status'),
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return array_merge(parent::rules(), [
            'q' => ['sometimes', 'nullable', 'string', 'max:100'],
            'status' => ['sometimes', 'nullable', Rule::in(['all', 'active', 'inactive'])],
        ]);
    }
}
