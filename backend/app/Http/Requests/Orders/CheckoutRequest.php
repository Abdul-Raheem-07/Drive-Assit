<?php

namespace App\Http\Requests\Orders;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->header('Idempotency-Key')) {
            $this->merge(['idempotency_key' => $this->header('Idempotency-Key')]);
        }
    }

    public function rules(): array
    {
        return [
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_email' => ['required', 'email', 'max:180'],
            'customer_phone' => ['required', 'string', 'max:24'],
            'delivery_address' => ['required', 'string', 'max:500'],
            'delivery_city' => ['required', 'string', 'max:100'],
            'payment_method' => ['required', Rule::in(['cod', 'demo'])],
            'idempotency_key' => ['required', 'string', 'max:100'],
        ];
    }
}
