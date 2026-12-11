export const TOUR_PAGE_SIZE = 7;

function isPaused(status) {
  const normalized = String(status || "").toUpperCase();
  return normalized !== "ACTIVE" && normalized !== "DRAFT";
}

function compareId(left, right) {
  return Number(left.id) - Number(right.id);
}

export function getTourStatusCounts(tours) {
  return tours.reduce((counts, tour) => {
    const status = String(tour.status || "").toUpperCase();
    if (status === "ACTIVE") counts.active += 1;
    else if (status === "DRAFT") counts.draft += 1;
    else counts.paused += 1;
    return counts;
  }, { active: 0, paused: 0, draft: 0 });
}

export function filterAndSortTours(tours, {
  statusFilter,
  destinationFilter,
  categoryFilter,
  priceFilter,
  sortBy,
  destinations
}) {
  const selectedDestination = destinations.find((destination) => String(destination.id) === destinationFilter);

  return tours
    .filter((tour) => {
      const status = String(tour.status || "").toUpperCase();
      if (statusFilter === "ACTIVE" && status !== "ACTIVE") return false;
      if (statusFilter === "PAUSED" && !isPaused(status)) return false;
      if (statusFilter === "DRAFT" && status !== "DRAFT") return false;

      if (destinationFilter && selectedDestination) {
        const sameId = String(tour.destinationId) === destinationFilter;
        const sameName = String(tour.destination || "").trim().toLocaleLowerCase("vi")
          === selectedDestination.name.trim().toLocaleLowerCase("vi");
        if (!sameId && !sameName) return false;
      }

      if (categoryFilter && String(tour.categoryId) !== categoryFilter) return false;

      const price = Number(tour.price);
      if (priceFilter === "UNDER_3000000" && price >= 3000000) return false;
      if (priceFilter === "3000000_5000000" && (price < 3000000 || price > 5000000)) return false;
      if (priceFilter === "OVER_5000000" && price <= 5000000) return false;
      return true;
    })
    .sort((left, right) => {
      if (sortBy === "price-asc") return Number(left.price) - Number(right.price) || compareId(left, right);
      if (sortBy === "price-desc") return Number(right.price) - Number(left.price) || compareId(left, right);
      if (sortBy === "name") return left.name.localeCompare(right.name, "vi") || compareId(left, right);
      if (sortBy === "departure") {
        const leftDate = Date.parse(left.startDate || "");
        const rightDate = Date.parse(right.startDate || "");
        if (Number.isFinite(leftDate) && Number.isFinite(rightDate) && leftDate !== rightDate) return leftDate - rightDate;
        if (Number.isFinite(leftDate) !== Number.isFinite(rightDate)) return Number.isFinite(leftDate) ? -1 : 1;
        return compareId(left, right);
      }
      return compareId(right, left);
    });
}
