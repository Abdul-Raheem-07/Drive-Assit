<?php

namespace App\Http\Requests\Reviews;

use Illuminate\Foundation\Http\FormRequest;

class StoreReviewRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'product_id' => ['sometimes', 'nullable', 'string', 'exists:products,id'],
            'booking_reference' => ['sometimes', 'nullable', 'string', 'exists:bookings,reference'],
            'rating' => ['required', 'integer', 'between:1,5'],
            'title' => ['sometimes', 'nullable', 'string', 'max:160'],
            'body' => ['required', 'string', 'min:5', 'max:5000'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator): void {
            $hasProduct = filled($this->input('product_id'));
            $hasBooking = filled($this->input('booking_reference'));
            if ($hasProduct === $hasBooking) {
                $validator->errors()->add('product_id', 'Provide exactly one product ID or completed booking reference.');
            }
        });
    }
}
