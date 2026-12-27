# Booking Page: architecture

## Overview

The app shows what the server knows, and sends bookings to it. The server keeps the only list of bookings.

```
mobile/
  App.tsx            fonts, and first screen
  src/domain/        the rules and sums, as plain functions with tests
  src/api/           talks to the server
  src/features/      the screens and their parts
  src/ui/            buttons, fields and cards in the look of the app
backend/
  config/salon.php   name, time zone, opening times and limits
  app/Salon/         the days and times on offer
  app/Http/          the three API addresses and the input rules
  database/          tables and example data
  tests/             API tests
```

The parts depend on each other in one direction:

```
features  ->  api  ->  domain        (phone)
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

### The look is part of the app

The files in `src/ui` are small and belong to this app alone. A shared library would tie projects together that have nothing else in common.

## Changing the database

Add a new Laravel migration. Do not edit one that is already in use.
