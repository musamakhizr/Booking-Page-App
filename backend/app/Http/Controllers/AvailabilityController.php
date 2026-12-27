<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Salon\OpeningTimes;
use Illuminate\Http\JsonResponse;

class AvailabilityController extends Controller
{
    /** Tells only which times are free. Who booked the others is private. */
    public function index(): JsonResponse
    {
        $dates = OpeningTimes::dates();
        $taken = Booking::whereIn('date', $dates)->get(['date', 'time'])->groupBy('date');

        $days = array_map(fn (string $date) => [
            'date' => $date,
            'slots' => array_map(fn (string $time) => [
                'time' => $time,
                'free' => ! $taken->get($date, collect())->contains('time', $time),
            ], OpeningTimes::times()),
        ], $dates);

        return response()->json(['data' => ['salon' => config('salon.name'), 'days' => $days]]);
    }
}
