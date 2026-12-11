import { describe, expect, it } from "vitest";
import {
  filterAndSortDestinations,
  getDestinationCountries,
  getDestinationRegion,
  getDestinationTourCount
} from "./destinationManagement.js";

const destinations = [
  { id: 1, name: "Da Nang", province: "Da Nang", country: "Vietnam" },
  { id: 2, name: "Sapa", province: "Lao Cai", country: "Vietnam" },
  { id: 3, name: "Tokyo", province: "Tokyo", country: "Japan" }
];
const tours = [
  { id: 1, destinationId: 1, status: "ACTIVE" },
  { id: 2, destinationId: 1, status: "INACTIVE" },
  { id: 3, destinationId: 3, status: "ACTIVE" },
  { id: 4, destinationId: 1, status: "ACTIVE" }
];

describe("destination management helpers", () => {
  it("classifies domestic regions and international destinations", () => {
    expect(getDestinationRegion(destinations[0])).toBe("Miền Trung");
    expect(getDestinationRegion(destinations[1])).toBe("Miền Bắc");
    expect(getDestinationRegion(destinations[2])).toBe("Quốc tế");
  });

  it("filters by region and country, then sorts by live tour count", () => {
    expect(filterAndSortDestinations(destinations, {
      region: "Miền Trung",
      country: "Vietnam",
      sortBy: "tours-desc",
      tours
    })).toEqual([destinations[0]]);
    expect(filterAndSortDestinations(destinations, {
      region: "",
      country: "",
      sortBy: "tours-desc",
      tours
    })).toEqual([destinations[0], destinations[2], destinations[1]]);
    expect(getDestinationTourCount(destinations[0], tours)).toBe(2);
  });

  it("lists available countries from the destination data", () => {
    expect(getDestinationCountries(destinations)).toEqual(["Japan", "Vietnam"]);
  });
});
