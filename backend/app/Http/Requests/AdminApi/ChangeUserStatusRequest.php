<?php

namespace App\Http\Requests\AdminApi;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class ChangeUserStatusRequest extends FormRequest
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
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $routeUser = $this->route('user');
                $routeUserId = $routeUser instanceof User ? $routeUser->getKey() : $routeUser;

                if (
                    $validator->errors()->isEmpty()
                    && (string) $routeUserId === (string) $this->user()->getKey()
                    && $this->input('status') === 'inactive'
                ) {
                    $validator->errors()->add('status', 'Admin tidak dapat menonaktifkan akunnya sendiri.');
                }
            },
        ];
    }
}
