# Booking Page: architecture

## Overview

The app shows what the server knows, and sends bookings to it. The server keeps the only list of bookings.

```
mobile/
  src/app/           the pages and tabs (Expo Router), one short file for each address
  src/brand.ts       name and colours of the app
  src/domain/        days, times and visits: plain functions with tests
  src/api/           talks to the server
  src/data/          the visits this phone remembers
  src/features/      the screens and their parts
  src/kit/           colours, motion and components, the same in all my apps
backend/
  config/salon.php   name, time zone, opening times and limits
  app/Salon/         the days and times on offer
  app/Http/          the three API addresses and the input rules
  database/          tables and example data
  tests/             API tests
```

The parts depend on each other in one direction:

```
features  ->  api, data  ->  domain   (phone)
controllers  ->  models  ->  SQLite   (server)
```

`domain` knows nothing about screens, the network or React. So the sums can be tested in milliseconds, and the look can change without touching a rule.

## Decisions

### A server, because customers use their own phones

This is the only one of the eight apps that needs one. Separate phones must share one truth.

### Laravel with SQLite

Validation, rate limits, migrations and tests are built in. One small salon writes a few times an hour, so SQLite is enough. For many salons, change `DB_CONNECTION` to MySQL or PostgreSQL. The unique index works the same there.

### The database decides, not the code

“Is it free?” followed by “save it” has a gap between the two. The unique index on date and time has none. The slower request gets status 409.

### Date and time are stored as text

“15:00” means 3 o’clock on the wall of the salon. As a moment in UTC it could move when a time zone rule changes.

### No accounts

Booking must be fast. The price is that anyone can book any name, so there is a limit for each address.

### One kit for all screens

`src/kit` has the colours, motion, buttons, sheets, charts, the welcome pages and the settings. It is developed in a project of its own and copied into the app, so this repository works alone. Nothing in the kit knows this app: colours come from `src/brand.ts`. Every pair of text and background colour is tested for a contrast of 4.5 to 1, in the light and the dark theme.

### Motion explains, it does not decorate

A sheet follows the finger, a new row fades in, a bar grows to its value. Movement runs on the UI thread with Reanimated and takes about a quarter of a second. When the phone asks for less motion, there is less motion.

### The phone remembers, the salon decides

“My visits” is a convenience: a short list of what was booked from this phone. Nothing is worked out from it, and deleting it cancels nothing. Only the server knows which times are free. So a visit is written down only after the server has answered 201.

### No tables on the phone

The phone keeps only a few small texts: light or dark, the list of visits, and that the welcome pages were seen. They are in the key-value store of `expo-sqlite`. The parts of the kit for tables and backups are not used here.

### Old times are shown as old

When a refresh fails, the page keeps the last times and says that they may be old, with a button to try again. An empty page would help nobody, and the server checks every booking anyway.

### The name is asked last, in a sheet

Choosing costs nothing, so nobody has to type before they have found a time. The sheet shows everything once more, and its button says what will happen.

## Changing the database

Add a new Laravel migration. Do not edit one that is already in use.
