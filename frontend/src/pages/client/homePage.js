export function getTourImageMap(tours, imageResults) {
  return new Map(tours.map((tour, index) => {
    const result = imageResults[index];
    const images = result.status === "fulfilled" ? result.value : [];
    const image = images.find((item) => item.isThumbnail) ?? images[0];
    return [String(tour.id), image?.imageUrl ?? ""];
  }));
}

export function getApprovedReviews(reviews) {
  return reviews.filter((review) => !review.status || review.status === "APPROVED");
}

export function getBookingCountByTour(bookings) {
  const counts = new Map();
  bookings.forEach((booking) => {
    if (booking.status === "CANCELLED" || booking.tourId == null) return;
    const key = String(booking.tourId);
    counts.set(key, (counts.get(key) ?? 0) + (Number(booking.participantCount) || 0));
  });
  return counts;
}

export function getRatingByTour(reviews) {
  const ratings = new Map();
  reviews.forEach((review) => {
    const key = String(review.tourId);
    const current = ratings.get(key) ?? [];
    current.push(Number(review.rating) || 0);
    ratings.set(key, current);
  });
  return new Map([...ratings].map(([key, values]) => [
    key,
    values.reduce((sum, value) => sum + value, 0) / values.length
  ]));
}

export function getFeaturedTours(tours, bookings, limit = 4) {
  const bookingCounts = getBookingCountByTour(bookings);
  return tours
    .filter((tour) => tour.status === "ACTIVE")
    .sort((left, right) => {
      const bookingDifference = (bookingCounts.get(String(right.id)) ?? 0)
        - (bookingCounts.get(String(left.id)) ?? 0);
      if (bookingDifference !== 0) return bookingDifference;
      const dateDifference = Date.parse(left.startDate ?? "") - Date.parse(right.startDate ?? "");
      return Number.isNaN(dateDifference) ? Number(left.id) - Number(right.id) : dateDifference;
    })
    .slice(0, limit);
}
