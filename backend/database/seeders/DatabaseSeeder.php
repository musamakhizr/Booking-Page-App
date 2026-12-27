<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Service;
use App\Salon\OpeningTimes;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /** The services of the salon, and a few example bookings so that some times are taken. */
    public function run(): void
    {
        $haircut = Service::create(['name' => 'Haircut', 'price' => 1500]);
        Service::create(['name' => 'Hair colour', 'price' => 6000]);
        Service::create(['name' => 'Bridal trial', 'price' => 9000]);

        [$tomorrow, $dayAfter] = OpeningTimes::dates();
        $examples = [
            [$tomorrow, '12:00', 'Hira'],
            [$tomorrow, '13:00', 'Mehak'],
            [$tomorrow, '16:00', 'Sana'],
            [$dayAfter, '11:00', 'Amna'],
            [$dayAfter, '17:00', 'Iqra'],
            [$dayAfter, '18:00', 'Nida'],
            [$dayAfter, '19:00', 'Maha'],
        ];
        foreach ($examples as [$date, $time, $name]) {
            Booking::create(['service_id' => $haircut->id, 'date' => $date, 'time' => $time, 'customer_name' => $name]);
        }
    }
}
