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
            'title' => ['required', 'string', 'min:3', 'max:80'],
            'intro' => ['required', 'string', 'min:10', 'max:300'],
            'story' => ['required', 'array', 'min:1', 'max:20'],
            'story.*' => ['required', 'string', 'min:10', 'max:400'],
            'values' => ['required', 'array', 'min:1', 'max:6'],
            'values.*' => ['required', 'array:title,description'],
            'values.*.title' => ['required', 'string', 'min:2', 'max:40'],
            'values.*.description' => ['required', 'string', 'min:5', 'max:160'],
        ];
    }
}
