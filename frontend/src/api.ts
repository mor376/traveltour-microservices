import type {
  Booking,
  BookingCreateRequest,
  BookingUpdateRequest,
  Tour,
  TourRequest,
} from "./types";

const tourApiUrl = import.meta.env.VITE_TOUR_API_URL ?? "http://localhost:8081";
const bookingApiUrl = import.meta.env.VITE_BOOKING_API_URL ?? "http://localhost:8082";

async function request<T>(baseUrl: string, path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    let message = `Request failed (${response.status})`;
    if (body) {
      try {
        const payload = JSON.parse(body) as { message?: string; detail?: string };
        message = payload.message ?? payload.detail ?? body;
      } catch {
        message = body;
      }
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}

export const api = {
  getTours: () => request<Tour[]>(tourApiUrl, "/api/tours"),
  createTour: (tour: TourRequest) =>
    request<Tour>(tourApiUrl, "/api/tours", { method: "POST", body: JSON.stringify(tour) }),
  updateTour: (id: number, tour: TourRequest) =>
    request<Tour>(tourApiUrl, `/api/tours/${id}`, { method: "PUT", body: JSON.stringify(tour) }),
  deleteTour: (id: number) =>
    request<void>(tourApiUrl, `/api/tours/${id}`, { method: "DELETE" }),
  getBookings: () => request<Booking[]>(bookingApiUrl, "/api/bookings"),
  getBookingsByEmail: (email: string) =>
    request<Booking[]>(bookingApiUrl, `/api/bookings?email=${encodeURIComponent(email)}`),
  createBooking: (booking: BookingCreateRequest) =>
    request<Booking>(bookingApiUrl, "/api/bookings", { method: "POST", body: JSON.stringify(booking) }),
  updateBooking: (id: number, booking: BookingUpdateRequest) =>
    request<Booking>(bookingApiUrl, `/api/bookings/${id}`, { method: "PUT", body: JSON.stringify(booking) }),
  deleteBooking: (id: number) =>
    request<void>(bookingApiUrl, `/api/bookings/${id}`, { method: "DELETE" }),
};
