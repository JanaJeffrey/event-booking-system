import api from "../lib/api";
import type {
  EventItem,
  EventsResponse,
} from "../types/event";

export interface CreateTicketTypeInput {
  name: string;
  description?: string;
  price: number;
  totalQuantity: number;
}

export interface CreateEventInput {
  title: string;
  description: string;
  venue: string;
  eventDate: string;
  category: string;
  imageUrl?: string;
  ticketTypes: CreateTicketTypeInput[];
}

export interface UpdateTicketTypeInput {
  id?: string;
  name: string;
  description?: string;
  price: number;
  totalQuantity: number;
}

export interface UpdateEventInput {
  title?: string;
  description?: string;
  venue?: string;
  eventDate?: string;
  category?: string;
  imageUrl?: string;
  ticketTypes?: UpdateTicketTypeInput[];
}

interface CreateEventResponse {
  success: boolean;
  message: string;
  data: {
    event: EventItem;
  };
}

interface ImageUploadResponse {
  success: boolean;
  message: string;
  data: {
    imageUrl: string;
    publicId: string;
  };
}

export const getMyEvents = async (
  params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    status?: "DRAFT" | "PUBLISHED" | "UNPUBLISHED" | "CANCELLED";
    sort?: "date_asc" | "date_desc" | "newest";
  } = {}
): Promise<EventsResponse> => {
  const response = await api.get<EventsResponse>(
    "/events/my-events",
    { params }
  );

  return response.data;
};

export const createEvent = async (
  data: CreateEventInput
): Promise<CreateEventResponse> => {
  const response = await api.post<CreateEventResponse>(
    "/events",
    data
  );

  return response.data;
};

export const updateEvent = async (
  eventId: string,
  data: UpdateEventInput
) => {
  const response = await api.patch(
    `/events/${eventId}`,
    data
  );

  return response.data;
};

export const uploadEventImage = async (
  file: File
): Promise<ImageUploadResponse> => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await api.post<ImageUploadResponse>(
    "/uploads/event-image",
    formData
  );

  return response.data;
};

export const publishEvent = async (eventId: string) => {
  const response = await api.patch(`/events/${eventId}/publish`);
  return response.data;
};

export const unpublishEvent = async (eventId: string) => {
  const response = await api.patch(`/events/${eventId}/unpublish`);
  return response.data;
};

export const deleteEvent = async (eventId: string) => {
  const response = await api.delete(`/events/${eventId}`);
  return response.data;
};