<?php

namespace App\Http\Requests;

use App\Salon\OpeningTimes;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBookingRequest extends FormRequest
{
    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return [
            'service_id' => ['required', 'integer', Rule::exists('services', 'id')],
            'date' => ['required', 'string', Rule::in(OpeningTimes::dates())],
            'time' => ['required', 'string', Rule::in(OpeningTimes::times())],
            'customer_name' => ['required', 'string', 'max:80'],
        ];
    }
}
