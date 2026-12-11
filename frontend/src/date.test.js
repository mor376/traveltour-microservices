import { describe, expect, it } from "vitest";
import { isDateWithinTour } from "./date.js";
describe("isDateWithinTour", () => {
    it("accepts either endpoint of the tour date range", () => {
        expect(isDateWithinTour("2027-01-15", "2027-01-15", "2027-01-17")).toBe(true);
        expect(isDateWithinTour("2027-01-17", "2027-01-15", "2027-01-17")).toBe(true);
    });
    it("rejects dates outside the tour date range", () => {
        expect(isDateWithinTour("2027-01-14", "2027-01-15", "2027-01-17")).toBe(false);
        expect(isDateWithinTour("2027-01-18", "2027-01-15", "2027-01-17")).toBe(false);
    });
    it("rejects a date when the tour dates are missing", () => {
        expect(isDateWithinTour("2027-01-16", null, "2027-01-17")).toBe(false);
        expect(isDateWithinTour("2027-01-16", "2027-01-15", null)).toBe(false);
    });
});
