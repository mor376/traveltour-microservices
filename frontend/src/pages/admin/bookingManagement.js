export function getPrimaryPayment(booking) {
  const payments = booking.payments ?? [];
  return payments.find((payment) => payment.paymentStatus === "PAID")
    ?? [...payments].sort((left, right) => Number(right.id) - Number(left.id))[0]
    ?? null;
}

export function getBookingStatusKey(booking) {
  if (booking.status === "CANCELLED") return "cancelled";
  const paymentStatus = getPrimaryPayment(booking)?.paymentStatus;
  if (paymentStatus === "PAID") return "paid";
  if (paymentStatus === "REFUNDED") return "refunded";
  if (booking.status === "PENDING") return "pending";
  if (paymentStatus === "PENDING") return "processing";
  return "confirmed";
}

export function filterBookings(bookings, {
  search = "",
  status = "all",
  paymentMethod = "",
  startDate = "",
  endDate = "",
  sortBy = "newest"
} = {}) {
  const query = search.trim().toLocaleLowerCase("vi");
  return bookings
    .filter((booking) => {
      if (status === "pending" && booking.status !== "PENDING") return false;
      if (status === "paid" && !booking.payments?.some((payment) => payment.paymentStatus === "PAID")) return false;
      if (status === "processing" && !booking.payments?.some((payment) => payment.paymentStatus === "PENDING")) return false;
      if (status === "cancelled" && booking.status !== "CANCELLED") return false;
      if (paymentMethod && !booking.payments?.some((payment) => payment.paymentMethod === paymentMethod)) return false;
      if (startDate && (!booking.travelDate || booking.travelDate < startDate)) return false;
      if (endDate && (!booking.travelDate || booking.travelDate > endDate)) return false;
      if (!query) return true;

      const searchableText = [
        booking.bookingCode,
        booking.customerName,
        booking.customerPhone,
        booking.customerEmail,
        booking.tourName
      ].join(" ").toLocaleLowerCase("vi");
      return searchableText.includes(query);
    })
    .sort((left, right) => {
      if (sortBy === "amount-desc") return Number(right.totalPrice) - Number(left.totalPrice);
      if (sortBy === "oldest") {
        return Date.parse(left.bookingDate ?? "") - Date.parse(right.bookingDate ?? "") || Number(left.id) - Number(right.id);
      }
      return Date.parse(right.bookingDate ?? "") - Date.parse(left.bookingDate ?? "") || Number(right.id) - Number(left.id);
    });
}
