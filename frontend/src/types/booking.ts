
export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED";

export interface BookingAttendee {
  _id: string;
  fullName: string;
  email: string;
}

export interface BookingItem {
  _id: string;
  bookingReference: string;
  attendee: BookingAttendee | string;
  event: string;
  ticketTypeId: string;
  eventTitle: string;
  ticketTypeName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: BookingStatus;
  confirmedAt?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface BookingsResponse {
  success: boolean;
  message: string;
  data: {
    bookings: BookingItem[];
    pagination: BookingPagination;
  };
}

export interface BookingActionResponse {
  success: boolean;
  message: string;
  data: {
    booking: BookingItem;
  };
}
