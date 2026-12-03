import api from "../lib/api";
import type {
  EventsResponse,
  EventResponse,
  EventQueryParams,
} from "../types/event";

export const getPublishedEvents = async (
  params: EventQueryParams = {},
): Promise<EventsResponse> => {
  const response = await api.get<EventsResponse>("/events", {
    params,
  });

  return response.data;
};

export const getPublishedEventById = async (
  eventId: string,
): Promise<EventResponse> => {
  const response = await api.get<EventResponse>(`/events/${eventId}`);

  return response.data;
};