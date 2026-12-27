<?php

use App\Models\Booking;
use Illuminate\Support\Facades\Artisan;

Artisan::command('salon:bookings', function () {
    $today = now(config('salon.timezone'))->toDateString();
    $bookings = Booking::with('service')->where('date', '>=', $today)->orderBy('date')->orderBy('time')->get();

    $this->table(
        ['Date', 'Time', 'Name', 'Service'],
        $bookings->map(fn (Booking $booking) => [$booking->date, $booking->time, $booking->customer_name, $booking->service->name]),
    );
})->purpose('Show the salon who comes when, from today on');
