import { describe, expect, it } from "vitest";
import { filterReviews, getReviewStats, normalizeReviewStatus } from "./reviewManagement.js";

const reviews = [
  { id: 1, tourId: 2, tourName: "Da Nang", customerName: "An", rating: 5, status: "APPROVED", comment: "Great tour", createdAt: "2026-12-01T10:00:00", reported: false },
  { id: 2, tourId: 3, tourName: "Sapa", customerName: "Bich", rating: 2, status: "PENDING", comment: "Needs follow-up", createdAt: "2026-12-02T10:00:00", reported: true },
  { id: 3, tourId: 2, tourName: "Da Nang", customerName: "Cuong", rating: 4, status: "REJECTED", comment: "Average", createdAt: "2026-12-03T10:00:00", reported: false }
];

describe("review management", () => {
  it("normalizes legacy statuses and calculates dashboard metrics", () => {
    expect(normalizeReviewStatus({})).toBe("PENDING");
    const stats = getReviewStats(reviews);
    expect(stats).toMatchObject({
      averageRating: 11 / 3,
      positiveCount: 2,
      reportedCount: 1,
      pendingCount: 1,
      approvedCount: 1,
      rejectedCount: 1
    });
    expect(stats.positiveRate).toBeCloseTo(200 / 3, 10);
  });

  it("filters by status, tour, rating, and text", () => {
    expect(filterReviews(reviews, { status: "reported" }).map((review) => review.id)).toEqual([2]);
    expect(filterReviews(reviews, { tourId: "2", rating: "5" }).map((review) => review.id)).toEqual([1]);
    expect(filterReviews(reviews, { search: "follow-up" }).map((review) => review.id)).toEqual([2]);
  });

  it("sorts reviews by rating and date", () => {
    expect(filterReviews(reviews, { sortBy: "rating-desc" }).map((review) => review.id)).toEqual([1, 3, 2]);
    expect(filterReviews(reviews, { sortBy: "oldest" }).map((review) => review.id)).toEqual([1, 2, 3]);
  });
});
