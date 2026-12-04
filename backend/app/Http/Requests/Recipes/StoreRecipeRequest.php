<?php

namespace App\Http\Requests\Recipes;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreRecipeRequest extends FormRequest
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
            'title' => ['required', 'string', 'min:3', 'max:100'],
            'excerpt' => ['required', 'string', 'min:10', 'max:200'],
            'story' => ['required', 'string', 'min:20', 'max:1000'],
            'categoryId' => [
                'required',
                'integer',
                Rule::exists('categories', 'id')->where('status', 'active'),
            ],
            'prepMinutes' => ['required', 'integer', 'min:0', 'max:1440'],
            'cookMinutes' => ['required', 'integer', 'min:0', 'max:1440'],
            'servings' => ['required', 'integer', 'min:1', 'max:50'],
            'difficulty' => ['required', Rule::in(['mudah', 'sedang', 'sulit'])],
            'ingredients' => ['required', 'array', 'min:1'],
            'ingredients.*' => ['required', 'array'],
            'ingredients.*.title' => ['sometimes', 'nullable', 'string', 'max:255'],
            'ingredients.*.items' => ['required', 'array', 'min:1'],
            'ingredients.*.items.*' => ['required', 'string', 'max:200'],
            'steps' => ['required', 'array', 'min:2'],
            'steps.*' => ['required', 'string', 'max:500'],
            'image' => [
                'nullable',
                'file',
                'image',
                'mimes:jpg,jpeg,png',
                'extensions:jpg,jpeg,png',
                'max:5120',
            ],
        ];
    }

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                if ((int) $this->input('prepMinutes') + (int) $this->input('cookMinutes') === 0) {
                    $validator->errors()->add('prepMinutes', 'Total waktu memasak harus lebih dari 0 menit.');
                }

                $ingredientCount = collect($this->input('ingredients'))
                    ->sum(fn (array $group): int => count($group['items']));

                if ($ingredientCount < 3) {
                    $validator->errors()->add('ingredients', 'Isi minimal 3 bahan.');
                }
            },
        ];
    }
}
