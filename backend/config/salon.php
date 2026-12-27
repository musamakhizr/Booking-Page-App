<?php

return [

    'name' => 'Zara’s Salon',

    // "Tomorrow" is tomorrow at the salon, not on the phone of the customer.
    'timezone' => 'Asia/Karachi',

    // Customers can book from tomorrow until this many days ahead.
    'days_ahead' => 5,

    // One chair: each time can be booked once a day.
    'times' => ['11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'],

    'bookings_per_minute' => (int) env('BOOKINGS_PER_MINUTE', 10),

];
