export function isDateWithinTour(date: string, startDate: string, endDate: string): boolean {
  return date >= startDate && date <= endDate;
}
