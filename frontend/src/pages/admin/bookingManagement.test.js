import { describe, expect, it } from "vitest";
import { filterBookings, getBookingStatusKey, getPrimaryPayment } from "./bookingManagement.js";

const bookings = [
  {
    id: 1, bookingCode: "TT-1001", customerName: "Nguyen Van An", customerPhone: "0901000001",
    tourName: "Tour Sa Pa", travelDate: "2027-01-10", bookingDate: "2026-12-01T10:00:00",
    totalPrice: 6400000, status: "PENDING", payments: [{ id: 1, paymentMethod: "VNPAY", paymentStatus: "PENDING" }]
  },
  {
    id: 2, bookingCode: "TT-1002", customerName: "Tran Thi Bich", customerPhone: "0901000002",
    tourName: "Da Nang", travelDate: "2027-02-20", bookingDate: "2026-12-02T10:00:00",
    totalPrice: 8400000, status: "CONFIRMED", payments: [{ id: 2, paymentMethod: "BANK_TRANSFER", paymentStatus: "PAID" }]
  },
  {
    id: 3, bookingCode: "TT-1003", customerName: "Le Hoang Cuong", customerPhone: "0901000003",
    tourName: "Phu Quoc", travelDate: "2027-02-28", bookingDate: "2026-12-03T10:00:00",
    totalPrice: 4500000, status: "CANCELLED", payments: [{ id: 3, paymentMethod: "CREDIT_CARD", paymentStatus: "REFUNDED" }]
  }
];

describe("filterBookings", () => {
  it("filters by customer, payment method, and travel-date range", () => {
    expect(filterBookings(bookings, { search: "van an" }).map((booking) => booking.id)).toEqual([1]);
    expect(filterBookings(bookings, { paymentMethod: "BANK_TRANSFER" }).map((booking) => booking.id)).toEqual([2]);
    expect(filterBookings(bookings, { startDate: "2027-02-01", endDate: "2027-02-25" }).map((booking) => booking.id)).toEqual([2]);
  });

  it("filters status tabs and sorts by highest total", () => {
    expect(filterBookings(bookings, { status: "paid" }).map((booking) => booking.id)).toEqual([2]);
    expect(filterBookings(bookings, { status: "cancelled" }).map((booking) => booking.id)).toEqual([3]);
    expect(filterBookings(bookings, { sortBy: "amount-desc" }).map((booking) => booking.id)).toEqual([2, 1, 3]);
  });
});

describe("booking payment status", () => {
  it("uses a paid payment as primary and resolves the display status", () => {
    const booking = {
      status: "PENDING",
      payments: [
        { id: 9, paymentMethod: "VNPAY", paymentStatus: "PENDING" },
        { id: 10, paymentMethod: "BANK_TRANSFER", paymentStatus: "PAID" }
      ]
    };
    expect(getPrimaryPayment(booking).id).toBe(10);
    expect(getBookingStatusKey(booking)).toBe("paid");
    expect(getBookingStatusKey({ status: "CONFIRMED", payments: [] })).toBe("confirmed");
  });
});
