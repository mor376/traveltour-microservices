import { describe, expect, it } from "vitest";
import { filterAndSortTours, getTourStatusCounts } from "./tourManagement.js";

const tours = [
  { id: 1, name: "Tour C", status: "ACTIVE", destinationId: 10, categoryId: 2, price: 5200000, startDate: "2027-03-01" },
  { id: 2, name: "Tour A", status: "ACTIVE", destinationId: 11, categoryId: 2, price: 2500000, startDate: "2027-01-01" },
  { id: 3, name: "Tour B", status: "INACTIVE", destinationId: 10, categoryId: 3, price: 4000000, startDate: "2027-02-01" },
  { id: 4, name: "Tour D", status: "DRAFT", destinationId: 10, categoryId: 2, price: 3000000, startDate: "2027-04-01" }
];

const destinations = [
  { id: 10, name: "Da Nang" },
  { id: 11, name: "Da Lat" }
];

describe("tour management filters", () => {
  it("counts active, paused, and draft tours from their API statuses", () => {
    expect(getTourStatusCounts(tours)).toEqual({ active: 2, paused: 1, draft: 1 });
  });

  it("combines status, destination, category, and price filters", () => {
    expect(filterAndSortTours(tours, {
      statusFilter: "ACTIVE",
      destinationFilter: "10",
      categoryFilter: "2",
      priceFilter: "OVER_5000000",
      sortBy: "newest",
      destinations
    }).map((tour) => tour.id)).toEqual([1]);
  });

  it("sorts by price and upcoming departure without mutating its input", () => {
    const originalIds = tours.map((tour) => tour.id);
    const byPrice = filterAndSortTours(tours, {
      statusFilter: "ALL",
      destinationFilter: "",
      categoryFilter: "",
      priceFilter: "ALL",
      sortBy: "price-asc",
      destinations
    });
    const byDeparture = filterAndSortTours(tours, {
      statusFilter: "ALL",
      destinationFilter: "",
      categoryFilter: "",
      priceFilter: "ALL",
      sortBy: "departure",
      destinations
    });

    expect(byPrice.map((tour) => tour.id)).toEqual([2, 4, 3, 1]);
    expect(byDeparture.map((tour) => tour.id)).toEqual([2, 3, 1, 4]);
    expect(tours.map((tour) => tour.id)).toEqual(originalIds);
  });
});
