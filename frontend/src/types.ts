export interface Tour {
  id: number;
  name: string;
  destination: string;
  description: string;
  durationDays: number;
  price: number;
  availableSeats: number;
  startDate: string;
  endDate: string;
}

export interface TourRequest {
  name: string;
  destination: string;
  description: string;
  durationDays: number;
  price: number;
  availableSeats: number;
  startDate: string;
  endDate: string;
}

export interface Booking {
  id: number;
  tourId: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  participantCount: number;
  travelDate: string;
  totalPrice: number;
  status: string;
}

export interface BookingCreateRequest {
  tourId: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  participantCount: number;
  travelDate: string;
}

export interface BookingUpdateRequest {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  travelDate: string;
}
