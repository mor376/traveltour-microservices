export function isDateWithinTour(date, startDate, endDate) {
    return Boolean(date && startDate && endDate && date >= startDate && date <= endDate);
}
