import { describe, expect, it } from "vitest";
import {
  getApprovedReviews,
  getBookingCountByTour,
  getFeaturedTours,
  getRatingByTour,
  getTourImageMap
} from "./homePage.js";

describe("home page data helpers", () => {
  it("uses the thumbnail from Tour Service and tolerates image failures", () => {
    const tours = [{ id: 1 }, { id: 2 }];
    const images = [
      { status: "fulfilled", value: [{ imageUrl: "gallery.jpg" }, { imageUrl: "cover.jpg", isThumbnail: true }] },
      { status: "rejected", reason: new Error("unavailable") }
    ];
    expect(getTourImageMap(tours, images)).toEqual(new Map([["1", "cover.jpg"], ["2", ""]]));
  });

  it("counts only non-cancelled booking participants", () => {
    const counts = getBookingCountByTour([
      { tourId: 1, participantCount: 2, status: "PENDING" },
      { tourId: 1, participantCount: 3, status: "CONFIRMED" },
      { tourId: 1, participantCount: 5, status: "CANCELLED" }
    ]);
    expect(counts.get("1")).toBe(5);
  });

  it("ranks active tours by participant count and filters public reviews", () => {
    const tours = [
      { id: 1, status: "ACTIVE", startDate: "2027-02-01" },
      { id: 2, status: "ACTIVE", startDate: "2027-01-01" },
      { id: 3, status: "INACTIVE", startDate: "2026-12-01" }
    ];
    const bookings = [
      { tourId: 1, participantCount: 2, status: "CONFIRMED" },
      { tourId: 2, participantCount: 5, status: "PENDING" }
    ];
    expect(getFeaturedTours(tours, bookings).map((tour) => tour.id)).toEqual([2, 1]);
    expect(getApprovedReviews([
      { id: 1, status: "APPROVED" },
      { id: 2, status: "PENDING" },
      { id: 3 }
    ]).map((review) => review.id)).toEqual([1, 3]);
  });

  it("calculates the average approved rating per tour", () => {
    const ratings = getRatingByTour([
      { tourId: 1, rating: 5 },
      { tourId: 1, rating: 3 },
      { tourId: 2, rating: 4 }
    ]);
    expect(ratings.get("1")).toBe(4);
    expect(ratings.get("2")).toBe(4);
  });
});
