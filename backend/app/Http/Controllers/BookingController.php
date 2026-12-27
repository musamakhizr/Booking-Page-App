<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBookingRequest;
use App\Models\Booking;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

class BookingController extends Controller
{
    public function store(StoreBookingRequest $request): JsonResponse
    {
        // There is no "is it still free?" question first: two people could both hear "yes".
        // The unique index on date and time decides, and the slower one gets a 409.
        try {
            $booking = Booking::create($request->validated());
        } catch (UniqueConstraintViolationException) {
            return response()->json(
                ['message' => 'Sorry, someone has just taken this time. Please pick another one.'],
                Response::HTTP_CONFLICT,
            );
        }

        return response()->json([
            'data' => $booking->only(['id', 'date', 'time', 'customer_name']) + ['service' => $booking->service->name],
        ], Response::HTTP_CREATED);
    }
}
