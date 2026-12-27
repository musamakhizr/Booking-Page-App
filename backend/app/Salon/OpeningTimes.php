<?php

namespace App\Salon;

use Illuminate\Support\Collection;

/** The days and times that customers may choose from, taken or not. */
class OpeningTimes
{
    /** @return list<string> Dates such as "2027-01-05", the first one is tomorrow. */
    public static function dates(): array
    {
        $today = now(config('salon.timezone'))->startOfDay();

        return Collection::times(
            config('salon.days_ahead'),
            fn (int $day) => $today->copy()->addDays($day)->toDateString(),
        )->all();
    }

    /** @return list<string> Times such as "15:00". */
    public static function times(): array
    {
        return config('salon.times');
    }
}
