import { describe, expect, it } from "vitest";
import { isDateWithinTour } from "./date";

describe("isDateWithinTour", () => {
  it("accepts either endpoint of the tour date range", () => {
    expect(isDateWithinTour("2027-01-15", "2027-01-15", "2027-01-17")).toBe(true);
    expect(isDateWithinTour("2027-01-17", "2027-01-15", "2027-01-17")).toBe(true);
  });

  it("rejects dates outside the tour date range", () => {
    expect(isDateWithinTour("2027-01-14", "2027-01-15", "2027-01-17")).toBe(false);
    expect(isDateWithinTour("2027-01-18", "2027-01-15", "2027-01-17")).toBe(false);
  });
});
