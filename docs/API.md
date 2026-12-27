# Booking Page: API

Address while developing: `http://localhost:8000/api`. All answers are JSON. No login is needed.

## GET /services

```json
{ "data": [ { "id": 1, "name": "Haircut", "price": 1500 } ] }
```

`price` is in whole rupees.

## GET /availability

The next five days by the clock of the salon, starting tomorrow. It never says who booked a time.

```json
{
  "data": {
    "salon": "Zara’s Salon",
    "days": [
      { "date": "2027-01-05", "slots": [ { "time": "11:00", "free": true }, { "time": "12:00", "free": false } ] }
    ]
  }
}
```

## POST /bookings

```json
{ "service_id": 1, "date": "2027-01-06", "time": "15:00", "customer_name": "Ayesha" }
```

| Status | Meaning | Body |
|---|---|---|
| 201 | Booked | `{ "data": { "id": 8, "date": "2027-01-06", "time": "15:00", "customer_name": "Ayesha", "service": "Haircut" } }` |
| 409 | Someone else has this time | `{ "message": "Sorry, someone has just taken this time. Please pick another one." }` |
| 422 | Something in the request is wrong | `{ "message": "...", "errors": { "time": ["..."] } }` |
| 429 | More than 10 bookings in a minute from one address | `{ "message": "Too Many Attempts." }` |

`date` and `time` must be among the days and times of `GET /availability`. `customer_name` has 1 to 80 characters.

Sending the same request twice is safe: the second one gets 409, and there is still one booking.
