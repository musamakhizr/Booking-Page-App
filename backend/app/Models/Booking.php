<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * `date` and `time` stay plain text ("2027-01-05", "15:00"). They are what the clock in the
 * salon shows, so they must never be moved to another time zone.
 */
class Booking extends Model
{
    protected $fillable = ['service_id', 'date', 'time', 'customer_name'];

    /** @return BelongsTo<Service, $this> */
    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }
}
