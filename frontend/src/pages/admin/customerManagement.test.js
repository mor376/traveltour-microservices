import { describe, expect, it } from "vitest";
import { buildCustomerRows, filterCustomers, getCustomerCode } from "./customerManagement.js";

const customers = [
  { id: 1, fullName: "Nguyen Van An", email: "an@example.com", phone: "0901", addresses: [] },
  { id: 2, fullName: "Tran Thi Bich", email: "bich@example.com", phone: "0902", addresses: [] }
];

const bookings = [
  { id: 10, customerEmail: "AN@example.com", bookingDate: "2026-12-01T10:00:00", totalPrice: 4000000, status: "CONFIRMED" },
  { id: 11, customerEmail: "an@example.com", bookingDate: "2026-12-02T10:00:00", totalPrice: 1000000, status: "CANCELLED" }
];

describe("buildCustomerRows", () => {
  it("aggregates booking metrics by normalized email", () => {
    const rows = buildCustomerRows(customers, bookings);
    expect(rows[0]).toMatchObject({ bookingCount: 2, activeBookingCount: 1, totalSpent: 4000000 });
    expect(rows[1]).toMatchObject({ bookingCount: 0, activeBookingCount: 0, totalSpent: 0 });
  });
});

describe("filterCustomers", () => {
  it("filters by activity and sorts by booking count", () => {
    const rows = buildCustomerRows(customers, bookings);
    expect(filterCustomers(rows, { tab: "active" }).map((row) => row.id)).toEqual([1]);
    expect(filterCustomers(rows, { tab: "without-bookings" }).map((row) => row.id)).toEqual([2]);
    expect(filterCustomers(rows, { sortBy: "bookings-desc" }).map((row) => row.id)).toEqual([1, 2]);
  });

  it("searches customer details and formats a customer code", () => {
    const rows = buildCustomerRows(customers, bookings);
    expect(filterCustomers(rows, { search: "0902" }).map((row) => row.id)).toEqual([2]);
    expect(getCustomerCode(rows[0])).toBe("KH-0001");
  });
});
