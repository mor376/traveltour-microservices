export function buildCustomerRows(customers, bookings) {
  const bookingsByEmail = new Map();
  bookings.forEach((booking) => {
    const email = booking.customerEmail?.trim().toLocaleLowerCase("vi");
    if (!email) return;
    const current = bookingsByEmail.get(email) ?? [];
    current.push(booking);
    bookingsByEmail.set(email, current);
  });

  return customers.map((customer) => {
    const relatedBookings = bookingsByEmail.get(customer.email?.trim().toLocaleLowerCase("vi")) ?? [];
    const activeBookings = relatedBookings.filter((booking) => booking.status !== "CANCELLED");
    const lastBooking = [...relatedBookings].sort((left, right) =>
      Date.parse(right.bookingDate ?? "") - Date.parse(left.bookingDate ?? "")
    )[0];
    return {
      ...customer,
      bookings: relatedBookings,
      bookingCount: relatedBookings.length,
      activeBookingCount: activeBookings.length,
      totalSpent: relatedBookings
        .filter((booking) => booking.status !== "CANCELLED")
        .reduce((sum, booking) => sum + (Number(booking.totalPrice) || 0), 0),
      lastBookingDate: lastBooking?.bookingDate ?? null
    };
  });
}

export function filterCustomers(customers, {
  search = "",
  tab = "all",
  sortBy = "name"
} = {}) {
  const query = search.trim().toLocaleLowerCase("vi");
  return customers
    .filter((customer) => {
      if (tab === "active" && customer.activeBookingCount === 0) return false;
      if (tab === "with-bookings" && customer.bookingCount === 0) return false;
      if (tab === "without-bookings" && customer.bookingCount > 0) return false;
      if (!query) return true;
      return [customer.fullName, customer.email, customer.phone, customer.id]
        .join(" ")
        .toLocaleLowerCase("vi")
        .includes(query);
    })
    .sort((left, right) => {
      if (sortBy === "spent-desc") return right.totalSpent - left.totalSpent;
      if (sortBy === "bookings-desc") return right.bookingCount - left.bookingCount;
      if (sortBy === "recent") {
        return Date.parse(right.lastBookingDate ?? "") - Date.parse(left.lastBookingDate ?? "")
          || left.fullName.localeCompare(right.fullName, "vi");
      }
      return left.fullName.localeCompare(right.fullName, "vi");
    });
}

export function getCustomerCode(customer) {
  return `KH-${String(customer.id).padStart(4, "0")}`;
}
