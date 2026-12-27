<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        // Booking needs no account, so a limit keeps one person from filling the whole week.
        RateLimiter::for('bookings', fn (Request $request) => Limit::perMinute(config('salon.bookings_per_minute'))->by($request->ip()));
    }
}
