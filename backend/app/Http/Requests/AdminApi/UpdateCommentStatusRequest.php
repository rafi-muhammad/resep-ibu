<?php

namespace App\Http\Requests\AdminApi;

use App\Models\RecipeComment;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCommentStatusRequest extends FormRequest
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
            'status' => ['required', Rule::in([RecipeComment::STATUS_VISIBLE, RecipeComment::STATUS_HIDDEN])],
        ];
    }
}
