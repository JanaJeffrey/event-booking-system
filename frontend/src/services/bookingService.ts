
import api from "../lib/api";

import type {
  BookingsResponse,
  BookingActionResponse,
} from "../types/booking";

export interface CreateBookingInput {
  eventId: string;
  ticketTypeId: string;
  quantity: number;
}

export const createBooking = async (
  data: CreateBookingInput
): Promise<BookingActionResponse> => {
  const response = await api.post<BookingActionResponse>(
    "/bookings",
    data
  );

  return response.data;
};

export const getMyBookings = async (
  params: {
    page?: number;
    limit?: number;
  } = {}
): Promise<BookingsResponse> => {
  const response = await api.get<BookingsResponse>(
    "/bookings/my",
    { params }
  );

  return response.data;
};

export const confirmBooking = async (
  bookingId: string
): Promise<BookingActionResponse> => {
  const response = await api.post<BookingActionResponse>(
    `/bookings/${bookingId}/confirm`
  );

  return response.data;
};

export const cancelBooking = async (
  bookingId: string
): Promise<BookingActionResponse> => {
  const response = await api.post<BookingActionResponse>(
    `/bookings/${bookingId}/cancel`
  );

  return response.data;
};
