# Booking Page: requirements

Version 2.0, 28 December 2026

## 1. Purpose

**Problem.** Bookings come by phone and chat while the owner is working. Two people get the same time, and one of them is angry.

**Users.** Customers of a small salon, and the owner of the salon. It also fits a clinic, a tutor or a repair shop.

**Goal.** A customer books in 20 seconds without a call, and a double booking is impossible.

## 2. User stories

- As a customer I see only times I can really have.
- As a customer I get a clear “booked” or a clear “no”, never a maybe.
- As a customer I find my time again without searching in old messages.
- As the owner I see who comes when.

## 3. Functional requirements

| No. | The app must | It is right when | Checked by |
|---|---|---|---|
| FR-1 | Show the services with prices. | The services come from the server, so a new price needs no new app. | Unit test and browser check |
| FR-2 | Offer the next five days, and each hour from 11 to 7. | The first day is tomorrow, by the clock of the salon and not of the phone. Each day says how many times are free. | API test, unit test and browser check |
| FR-3 | Show taken times differently, and make them impossible to press. | They have a line through the text and a border, and they are disabled. | Browser check |
| FR-4 | Book with a name and one button. | Service, day, time and price stand above the button, and the button says what will happen: “Book Wednesday, 3:00”. Two fast taps book once. | Browser check |
| FR-5 | Confirm the booking clearly. | A page of its own has the name, the service, the day and the time. | Browser check |
| FR-6 | Never give one time to two people. | Out of 40 requests in the same moment, one is accepted and 39 get “taken”. | API tests, browser check with two phones, and a race test (last run with version 1) |
| FR-7 | Tell the truth when the connection fails. | The app says it could not confirm, tries to load the times again and never shows a false “Booked”. | Unit test and browser check |
| FR-8 | Keep the names of customers private. | The list of times never contains a name. | API test |
| FR-9 | Let the salon see its bookings. | `php artisan salon:bookings` shows them from today on. | API test |
| FR-10 | Show that times are loading, and offer another try. | Grey shapes while waiting. Without an answer: “The salon cannot be reached” with “Try again”. Old times stay visible and are marked as old. | Browser check |
| FR-11 | Remember the visits booked with this phone. | They are still there after the app is closed. The next one is on top, old ones stand under “Earlier”. | Unit test and browser check |
| FR-12 | Fill in the name of the last visit. | A second booking needs no typing. | Browser check |
| FR-13 | Share the details of a visit. | The text has service, salon, day, time, price and name. | Unit test and browser check. The share sheet is not checked on a phone yet |
| FR-14 | Delete the list of visits after a question. | The list is gone from the phone. The booking at the salon stays, and the question says so. | Browser check |

“Unit test” means the tests in this repository. “Browser check” means a script that used the web version like a person. None of the points has been checked on a real phone yet.

## 4. Rules

- One chair: one booking for each date and time.
- Bookings are possible from tomorrow until five days ahead.
- A name has 1 to 80 characters.
- At most 10 bookings a minute from one address.

## 5. Data

On the server:

| Table | Content |
|---|---|
| services | id, name (unique), price in whole rupees |
| bookings | id, service_id, date, time, customer_name, created_at, updated_at. Date and time together are unique |

On the phone: a list of the visits booked with it (salon, service, price, date, time, name), and the choices for the look of the app. They are small texts in the storage of the app, without tables.

The first set-up of the server adds three services and a few invented bookings.

## 6. Quality requirements

| Topic | Requirement |
|---|---|
| Connection | A request that takes longer than 10 seconds counts as failed. The person can try again. |
| Data | The server stores only what a booking needs: a name, a service, a date and a time. |
| Safe saving | A booking exists only when the server has answered 201. |
| Light and dark | Follows the phone, or the choice in the settings. Text has a contrast of at least 4.5 to 1 in both. |
| Motion | Short, and less of it when the phone asks for less motion. |
| Small screens | Works from 360 points wide, without scrolling sideways. |
| Accessibility | Every button and field has a spoken name. State is never shown by colour alone where a mistake would matter. |
| Language | Short, plain English. Amounts in rupees. |
| Platforms | Android 7 or newer, iOS 16.4 or newer, and current browsers. |

## 7. Not part of version 2

- Cancelling or moving a booking
- Phone numbers and reminders
- Accounts, payments and several employees
- An admin page for the owner
- Services that take longer than one hour

## 8. Known limits

- A customer cannot cancel in the app. They must call the salon.
- “My visits” is only on this phone. It does not learn when the salon changes or cancels a booking, and a new phone starts with an empty list.
- The salon has only a name. Before real use, add a phone number.
- If the answer gets lost on the way, the app cannot tell whether the booking arrived. It asks the customer to check.
- All phones behind one internet address share the limit of 10 bookings a minute.
- Real use needs hosting with HTTPS and a backup of the database. Neither is part of this project.
