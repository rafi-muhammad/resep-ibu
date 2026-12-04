<?php

namespace App\Http\Requests\AdminApi;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveTeamMemberRequest extends FormRequest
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
        $required = $this->isMethod('POST') ? ['required'] : ['sometimes', 'required'];

        return [
            'name' => [...$required, 'string', 'min:3', 'max:60'],
            'role' => [...$required, 'string', 'min:3', 'max:60'],
            'bio' => ['sometimes', 'nullable', 'string', 'max:240'],
            'avatar' => $this->hasFile('avatar')
                ? ['sometimes', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'extensions:jpg,jpeg,png,webp', 'max:2048']
                : ['sometimes', 'nullable', 'string', 'max:255'],
            'status' => ['sometimes', Rule::in(['active', 'inactive'])],
            'order' => ['sometimes', 'integer', 'min:0', 'max:65535'],
        ];
    }
}
