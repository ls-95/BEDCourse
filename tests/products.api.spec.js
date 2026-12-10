import { expect, test } from "@playwright/test";

test("GET /products returns status 200", async ({ request }) => {
	const res = await request.get("/products");
	expect(res.status()).toBe(200);
});

test("the response is JSON", async ({ request }) => {
	const res = await request.get("/products");
	expect(res.headers()["content-type"]).toContain("application/json");
});

test("data in the JSON is an array and not empty", async ({ request }) => {
	const res = await request.get("/products");
	const body = await res.json();

	expect(Array.isArray(body.data)).toBe(true);
	expect(body.data.length).toBeGreaterThan(0);
});

test("first product contains 'name' and 'price'", async ({ request }) => {
	const res = await request.get("/products");
	const body = await res.json();

	expect(body.data[0]).toHaveProperty("name");
	expect(body.data[0]).toHaveProperty("price");
});

test("/products/{id} returns the same name as in the list", async ({
	request,
}) => {
	const listRes = await request.get("/products");
	const listBody = await listRes.json();

	const res = await request.get(`/products/${listBody.data[0].id}`);
	const body = await res.json();

	expect(body.name).toBe(listBody.data[0].name);
});

test("GET /products/does-not-exist return an error status", async ({
	request,
}) => {
	const res = await request.get("/products/does-not-exist");

	expect(res.status()).toBe(404);
});
