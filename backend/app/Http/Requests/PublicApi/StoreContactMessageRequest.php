<?php

namespace App\Http\Requests\PublicApi;

use App\Enums\ContactTopic;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreContactMessageRequest extends FormRequest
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
            'name' => ['required', 'string', 'min:2', 'max:80'],
            'email' => ['required', 'string', 'email', 'max:255'],
            'topic' => ['required', Rule::in(ContactTopic::values())],
            'subject' => ['required', 'string', 'min:4', 'max:120'],
            'message' => ['required', 'string', 'min:20', 'max:2000'],
        ];
    }
}
