// MEDIUM · Bookings API · Tasks M1, M2, M3
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { BookingSchema } from "../src/bookings";
import e from "express";

let app: ReturnType<typeof createApp>;
beforeEach(() => {
	app = createApp();
});

const booking = {
	guestName: "Bethany",
	partySize: 3,
	date: "2026-12-23",
	time: "17:00",
	tableId: 4,
};

describe("M1 · POST /api/bookings", () => {
	it("creates a CONFIRMED booking", async () => {
		const res = await request(app).post("/api/bookings").send(booking);
		expect(res.status).toBe(201);
		expect(res.body.id).toBe(4);
		expect(res.body.status).toBe("CONFIRMED");
		expect(() => BookingSchema.parse(res.body)).not.toThrow();
	});

	it.each([
		[0, 400],
		[1, 201],
		[8, 201],
		[9, 400],
	])("partySize %i gives %i", async (partySize, expected) => {
		const res = await request(app)
			.post("/api/bookings")
			.send({ ...booking, partySize });

		expect(res.status).toBe(expected);

		if (expected === 400) {
			expect(res.body.issues).toHaveProperty("partySize");
		}
	});

	it.each([
		[0, 400],
		[1, 201],
		[5, 201],
		[6, 400],
	])("tableId %i gives %i", async (tableId, expected) => {
		const res = await request(app)
			.post("/api/bookings")
			.send({ ...booking, tableId });

		expect(res.status).toBe(expected);
		if (expected === 400) {
			expect(res.body.issues).toHaveProperty("tableId");
		}
	});

	it.each([
		["an impossible date", "date", "2026-13-40"],
		["a wrong date format", "date", "24/12/2026"],
		["a time that isn't a seating", "date", "18:00"],
	])("rejects %s with 400", async (_description, field, value) => {
		const res = await request(app)
			.post("/api/bookings")
			.send({ ...booking, [field]: value });
		expect(res.status).toBe(400);
		expect(res.body.issues).toHaveProperty(field);
	});

	it("returns only the bookings on that day", async () => {
		const res = await request(app)
			.get("/api/bookings")
			.query({ date: "2026-12-24" });
		expect(res.status).toBe(200);
		expect(res.body).toHaveLength(2);
	});
});

describe("M2 · double bookings and cancelling", () => {
	it("rejects a double booking with 409", async () => {
		const res = await request(app).post("/api/bookings").send({
			guestName: "Rick Astley",
			partySize: 2,
			date: "2026-12-24",
			time: "19:00",
			tableId: 2,
		});

		expect(res.status).toBe(409);
	});

	it("allows the same table at a different time", async () => {
		const res = await request(app).post("/api/bookings").send({
			guestName: "David Brent",
			partySize: 2,
			date: "2026-12-24",
			time: "21:00",
			tableId: 2,
		});

		expect(res.status).toBe(201);
	});

	it("allows booking a slot that was cancelled", async () => {
		const res = await request(app).post("/api/bookings").send({
			guestName: "Dwight Schrute",
			partySize: 2,
			date: "2026-12-31",
			time: "21:00",
			tableId: 5,
		});

		expect(res.status).toBe(201);
	});

	it("cancel Andersson booking, then book the free slot", async () => {
		const cancelled = await request(app).post("/api/bookings/1/cancel");
		expect(cancelled.status).toBe(200);
		expect(cancelled.body.status).toBe("CANCELLED");

		const res = await request(app).post("/api/bookings").send({
			guestName: "Derek Trotter",
			partySize: 2,
			date: "2026-12-24",
			time: "19:00",
			tableId: 5,
		});

		expect(res.status).toBe(201);
	});

	it("rejects cancelling twice with 409", async () => {
		await request(app).post("/api/bookings/1/cancel").expect(200);

		const res = await request(app).post("/api/bookings/1/cancel");
		expect(res.status).toBe(409);
	});

	it("returns 404 when cancelling an unknown id", async () => {
		const res = await request(app).post("/api/bookings/99/cancel");
		expect(res.status).toBe(404);
	});
});

describe("M3 · PATCH /api/bookings/:id", () => {
	it.todo("changes only the fields that were sent");
});
