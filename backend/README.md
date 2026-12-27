# Booking Page: server

The API behind the app. See the [main README](../README.md) for how to run it, and [docs/API.md](../docs/API.md) for the addresses.

```
composer run setup          first time: packages, settings, database, examples
php artisan serve           start
php artisan test            tests
php artisan salon:bookings  who comes when
php artisan migrate:fresh --seed   start again with the examples (deletes all bookings)
```

The name, time zone, opening times and limits of the salon are in `config/salon.php`.
