# Booking Page

Customers pick a free time at the salon. Nobody can take a time twice.

<img src="docs/screenshots/booking.png" width="260" alt="Choosing a time"> <img src="docs/screenshots/booked.png" width="260" alt="After booking"> 

## What it does

- Show the services with prices.
- Offer the next five days, and each hour from 11 to 7.
- Show taken times differently, and make them impossible to press.
- Book with a name and one button.
- Confirm the booking clearly.
- Never give one time to two people.
- Tell the truth when the connection fails.
- Keep the names of customers private.
- Let the salon see its bookings.

**Server:** needed. Customers book from their own phones, so all phones must share one list of taken times.

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer, PHP 8.3 or newer with the SQLite extension, and [Composer](https://getcomposer.org).

### 1. The server

```
cd backend
composer run setup
php artisan serve --host=0.0.0.0
```

`composer run setup` installs the packages, makes the database and adds the services with a few example bookings. Run it once. `--host=0.0.0.0` lets phones in the same Wi-Fi reach the server. Windows may ask to allow it.

To see the bookings: `php artisan salon:bookings`

### 2. The app

Open a second terminal:

```
cd mobile
npm install
npm start
```

Then press `w` for the browser, or scan the QR code with Expo Go on your phone. The phone and the computer must be in the same Wi-Fi.

While developing, the app finds the server by itself. For a real build, copy `mobile/.env.example` to `mobile/.env` and set `EXPO_PUBLIC_API_URL` to the address of the server.

## Check it

```
cd mobile
npm run check
```

This runs the type check and the unit tests.

```
cd backend
php artisan test
```

This runs the API tests, with the double-booking tests.

## Built with

React Native and Expo SDK 58, TypeScript, Laravel 13 and SQLite.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why
- [API](docs/API.md): the three addresses of the server

## Limits

- A customer cannot cancel in the app. They must call the salon.
- The salon has only a name. Before real use, add a phone number.
- If the answer gets lost on the way, the app cannot tell whether the booking arrived. It asks the customer to check.
- All phones behind one internet address share the limit of 10 bookings a minute.
- Real use needs hosting with HTTPS and a backup of the database. Neither is part of this project.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
