# Server

Express and MongoDB API.

## Run

1. Copy `.env.example` to `.env` and fill it in.
2. `npm install`
3. `npm run dev`
4. `npm test`

`npm test` also runs a full order test if `TEST_MONGODB_URL` points to a database whose name ends in `_test`.
That database is wiped by the test.

## Choices

- **Tokens:** logging out raises `tokenVersion`, which rejects every older token.
- **Stock:** each item is checked and reduced in one database operation, so the last unit cannot be sold twice.
- **Orders:** each item moves from placed to packed, shipped and delivered, one step at a time. A shopper can cancel
  until something has shipped, and the stock goes back. Orders made before this feature count as placed.
- **Repeated requests:** checkout sends an id with each order. A unique index lets only the first copy buy, so a
  double click or a retry cannot order twice.
- **Seller cancellations:** a reason is required. Stock goes back only for "cannot deliver", because missing or
  damaged units are not there to sell.
- **Estimates:** dispatch time shows after 5 shipped items, and days of stock left after 3 sales in 30 days.
- **Prices:** order totals are calculated on the server.
- **Ownership:** customers reach only their own addresses, sellers only their own products and orders.
- **Limits:** rate limits per IP, a 100 KB request body, 2 MB images and 50 products per page.

## Tested

`tests/trust.test.js` runs against a real MongoDB with one app server:

- 25 purchases sent at once for 5 units: 5 succeed and stock ends at 0.
- The same order sent 10 times at once: 1 order is created.
- A buyer and a seller cancelling together: one succeeds and stock is returned once.

## Not covered

- Stock is restored by code if an order fails to save. A crash at that moment needs a database transaction.
- Rate limit counts are kept in memory, so they reset on restart and are not shared between servers.
- Payments are not connected to a payment provider.
- Large DDoS attacks have to be stopped before they reach the app, by the host or a service such as Cloudflare.

## Sample products

`npm run seed` adds about 150 sample products. Running it again updates them instead of adding copies.
Product data and photos come from [DummyJSON](https://github.com/Ovi/DummyJSON) (MIT licence).

### Demo accounts

Set `DEMO_PASSWORD` in `.env`, then run `npm run seed:demo`. It creates the sign-ins `demoshopper` and `demoseller`
and gives the seller some of the sample products. To give them to a seller you already have, run
`npm run seed:demo -- <seller id>`.
