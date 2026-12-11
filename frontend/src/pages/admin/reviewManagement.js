export const REVIEW_STATUS = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED"
};

export function normalizeReviewStatus(review) {
  if (review.status === REVIEW_STATUS.APPROVED || review.status === REVIEW_STATUS.REJECTED) {
    return review.status;
  }
  return REVIEW_STATUS.PENDING;
}

export function getReviewStats(reviews) {
  const total = reviews.length;
  const ratingTotal = reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0);
  const positive = reviews.filter((review) => Number(review.rating) >= 4).length;
  const reported = reviews.filter((review) => review.reported).length;
  return {
    averageRating: total ? ratingTotal / total : 0,
    positiveRate: total ? positive / total * 100 : 0,
    positiveCount: positive,
    reportedCount: reported,
    pendingCount: reviews.filter((review) => normalizeReviewStatus(review) === REVIEW_STATUS.PENDING).length,
    approvedCount: reviews.filter((review) => normalizeReviewStatus(review) === REVIEW_STATUS.APPROVED).length,
    rejectedCount: reviews.filter((review) => normalizeReviewStatus(review) === REVIEW_STATUS.REJECTED).length
  };
}

export function filterReviews(reviews, {
  search = "",
  status = "all",
  tourId = "",
  rating = "",
  sortBy = "newest"
} = {}) {
  const query = search.trim().toLocaleLowerCase("vi");
  return reviews
    .filter((review) => {
      if (status === "reported" && !review.reported) return false;
      if (status !== "all" && status !== "reported" && normalizeReviewStatus(review) !== status) return false;
      if (tourId && String(review.tourId) !== String(tourId)) return false;
      if (rating && Number(review.rating) !== Number(rating)) return false;
      if (!query) return true;
      return [
        review.customerName,
        review.tourName,
        review.title,
        review.comment,
        review.adminResponse
      ].join(" ").toLocaleLowerCase("vi").includes(query);
    })
    .sort((left, right) => {
      if (sortBy === "rating-desc") return Number(right.rating) - Number(left.rating);
      if (sortBy === "rating-asc") return Number(left.rating) - Number(right.rating);
      if (sortBy === "oldest") {
        return Date.parse(left.createdAt ?? "") - Date.parse(right.createdAt ?? "") || Number(left.id) - Number(right.id);
      }
      return Date.parse(right.createdAt ?? "") - Date.parse(left.createdAt ?? "") || Number(right.id) - Number(left.id);
    });
}
