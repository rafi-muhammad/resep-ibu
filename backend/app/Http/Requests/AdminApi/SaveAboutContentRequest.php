<?php

namespace App\Http\Requests\AdminApi;

use Illuminate\Foundation\Http\FormRequest;

class SaveAboutContentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:120'],
            'intro' => ['required', 'string', 'max:2000'],
            'story' => ['required', 'array', 'max:20'],
            'story.*' => ['required', 'string', 'max:5000'],
            'values' => ['required', 'array'],
            'values.*' => ['required', 'array:title,description'],
            'values.*.title' => ['required', 'string', 'max:100'],
            'values.*.description' => ['required', 'string', 'max:500'],
        ];
    }
}
