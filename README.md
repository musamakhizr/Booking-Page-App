# Booking Page

Customers pick a free time at the salon. Nobody can take a time twice.

<img src="docs/screenshots/booking.png" width="200" alt="Choosing a time"> <img src="docs/screenshots/confirm.png" width="200" alt="The last look before booking"> <img src="docs/screenshots/booked.png" width="200" alt="After booking"> <img src="docs/screenshots/visits.png" width="200" alt="My visits">

<img src="docs/screenshots/welcome.png" width="200" alt="Welcome"> <img src="docs/screenshots/loading.png" width="200" alt="While the times are loading"> <img src="docs/screenshots/no-connection.png" width="200" alt="Without a connection"> <img src="docs/screenshots/offline.png" width="200" alt="When the connection breaks while booking">

<img src="docs/screenshots/booking-dark.png" width="200" alt="Choosing a time in the dark theme"> <img src="docs/screenshots/settings.png" width="200" alt="Settings in the dark theme">

## How it works

```mermaid
flowchart TD
  open["Open the app"] --> ask["Ask the server for services and free times"]
  ask --> reach{"Does it answer?"}
  reach -- "no" --> retry["Say so, and offer to try again"] --> ask
  reach -- "yes" --> choose["Choose a service, a day and a time"]
  choose --> look["Last look, and the name"]
  look --> send["Send the booking"]
  send --> free{"Is the time still free?"}
  free -- "taken by someone else" --> other["Say so, and show the new times"] --> choose
  free -- "no answer" --> unsure["Say that it is not certain, and check the times"] --> ask
  free -- "yes" --> saved[("Database of the salon: one booking for each time")]
  saved --> done["You are booked: share the details"]
  done --> visits["My visits, remembered on this phone"]
  saved --> salon["The salon sees its list with one command"]
```

The server decides. Two people can press the button in the same second, and the database still gives the time to only one of them.

## What it does

For the customer, in the app:

- Show the services with prices, the next five days with the number of free times, and each hour from 11 to 7.
- Cross out taken times, and make them impossible to press.
- Show service, day, time and price once more, then book with a name and one button.
- Confirm the booking clearly, and share the details with a friend.
- Never give one time to two people.
- Tell the truth when the connection fails, and offer another try.
- Remember the visits that were booked with this phone.
- Light and dark theme.

For the salon, on the server:

- See who comes when, with one command. There is no page for the owner in the app.
- Keep the names of customers private.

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

React Native and Expo SDK 58, TypeScript, Expo Router, Reanimated, Gesture Handler, Laravel 13 and SQLite.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why
- [Privacy](docs/PRIVACY.md): what is saved, and where
- [Changes](CHANGELOG.md): what is new in each version
- [API](docs/API.md): the three addresses of the server

## Limits

- A customer cannot cancel in the app. They must call the salon.
- “My visits” is only on this phone. It does not learn when the salon changes or cancels a booking.
- The salon has only a name. Before real use, add a phone number.
- If the answer gets lost on the way, the app cannot tell whether the booking arrived. It asks the customer to check.
- All phones behind one internet address share the limit of 10 bookings a minute.
- Real use needs hosting with HTTPS and a backup of the database. Neither is part of this project.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
