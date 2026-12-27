<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Service;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class BookingApiTest extends TestCase
{
    use RefreshDatabase;

    private Service $haircut;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow(Carbon::parse('2027-01-04 10:00', 'Asia/Karachi'));
        $this->haircut = Service::create(['name' => 'Haircut', 'price' => 1500]);
    }

    /** @param array<string, mixed> $change */
    private function booking(array $change = []): array
    {
        return $change + [
            'service_id' => $this->haircut->id,
            'date' => '2027-01-06',
            'time' => '15:00',
            'customer_name' => 'Ayesha',
        ];
    }

    public function test_lists_the_services_with_prices(): void
    {
        $this->getJson('/api/services')->assertOk()->assertExactJson([
            'data' => [['id' => $this->haircut->id, 'name' => 'Haircut', 'price' => 1500]],
        ]);
    }

    public function test_offers_the_next_five_days_from_eleven_to_seven(): void
    {
        $days = $this->getJson('/api/availability')->assertOk()->json('data.days');

        $this->assertSame(
            ['2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08', '2027-01-09'],
            array_column($days, 'date'),
        );
        foreach ($days as $day) {
            $this->assertCount(9, $day['slots']);
            $this->assertSame('11:00', $day['slots'][0]['time']);
            $this->assertSame('19:00', $day['slots'][8]['time']);
        }
    }

    public function test_tomorrow_follows_the_clock_of_the_salon(): void
    {
        // 20:30 in London is already 01:30 on the next day in Karachi.
        Carbon::setTestNow(Carbon::parse('2027-01-04 20:30', 'UTC'));

        $this->getJson('/api/availability')->assertJsonPath('data.days.0.date', '2027-01-06');
    }

    public function test_books_a_time_and_shows_it_as_taken(): void
    {
        $this->postJson('/api/bookings', $this->booking())
            ->assertCreated()
            ->assertJsonPath('data.date', '2027-01-06')
            ->assertJsonPath('data.time', '15:00')
            ->assertJsonPath('data.customer_name', 'Ayesha')
            ->assertJsonPath('data.service', 'Haircut');

        $slots = collect($this->getJson('/api/availability')->json('data.days.1.slots'))->pluck('free', 'time');
        $this->assertFalse($slots['15:00']);
        $this->assertCount(8, $slots->filter());
    }

    public function test_the_second_person_cannot_take_the_same_time(): void
    {
        $this->postJson('/api/bookings', $this->booking())->assertCreated();

        $this->postJson('/api/bookings', $this->booking(['customer_name' => 'Hina']))
            ->assertConflict()
            ->assertJsonPath('message', 'Sorry, someone has just taken this time. Please pick another one.');

        $this->assertSame(['Ayesha'], Booking::pluck('customer_name')->all());
    }

    public function test_the_database_itself_refuses_a_double_booking(): void
    {
        Booking::create($this->booking());

        $this->expectException(UniqueConstraintViolationException::class);
        Booking::create($this->booking(['customer_name' => 'Hina']));
    }

    public function test_the_same_time_on_another_day_is_free(): void
    {
        $this->postJson('/api/bookings', $this->booking())->assertCreated();
        $this->postJson('/api/bookings', $this->booking(['date' => '2027-01-07']))->assertCreated();
    }

    /** @return array<string, array{string, mixed}> */
    public static function wrongInput(): array
    {
        return [
            'no name' => ['customer_name', ''],
            'only spaces' => ['customer_name', '   '],
            'a name that is too long' => ['customer_name', str_repeat('a', 81)],
            'today' => ['date', '2027-01-04'],
            'six days ahead' => ['date', '2027-01-10'],
            'not a date' => ['date', 'tomorrow'],
            'before opening' => ['time', '10:00'],
            'between two times' => ['time', '15:30'],
            'an unknown service' => ['service_id', 999],
            'no service' => ['service_id', null],
        ];
    }

    #[DataProvider('wrongInput')]
    public function test_refuses_wrong_input(string $field, mixed $value): void
    {
        $this->postJson('/api/bookings', $this->booking([$field => $value]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors($field);

        $this->assertDatabaseEmpty('bookings');
    }

    public function test_the_names_of_other_customers_stay_private(): void
    {
        Booking::create($this->booking());

        $this->assertStringNotContainsString('Ayesha', $this->getJson('/api/availability')->content());
    }

    public function test_one_address_cannot_send_bookings_without_end(): void
    {
        config(['salon.bookings_per_minute' => 2]);

        $this->postJson('/api/bookings', $this->booking(['time' => '11:00']))->assertCreated();
        $this->postJson('/api/bookings', $this->booking(['time' => '12:00']))->assertCreated();
        $this->postJson('/api/bookings', $this->booking(['time' => '13:00']))->assertTooManyRequests();
    }

    public function test_the_salon_can_list_its_bookings(): void
    {
        Booking::create($this->booking());

        $this->artisan('salon:bookings')->expectsOutputToContain('Ayesha')->assertSuccessful();
    }
}
