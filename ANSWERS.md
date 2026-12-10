# Easy

## Exercise 1

The URL of the products endpoint: `https://api.practicesoftwaretesting.com/products`.
Three fields that every product had are `id`, `name` and `description`.

The show the same products because the website gets all its data from this API.

## Exercise 2

`npx playwright show-report` opens up a page at `localhost:9323` that shows the status of each test. I can click on each test to see details. When a test fails, this page automatically pops up. The report shows which line failed and what value was expected and what value was recieved. This can help solve the problem faster.

## Exercise 3

I got the status code `404` for the product that doesn't exist. It is expected as the request was fine but the id of the product doesn't exist.