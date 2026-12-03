export interface EventOrganizer {
  _id: string;
  fullName: string;
}

export interface EventCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
}

export interface EventTicketType {
  _id: string;
  name: string;
  description?: string;
  price: number;
  totalQuantity: number;
  availableQuantity: number;
}

export interface EventItem {
  _id: string;
  title: string;
  description: string;
  organizer: EventOrganizer;
  venue: string;
  eventDate: string;
  category: EventCategory;
  imageUrl?: string;
  ticketTypes: EventTicketType[];
  status: "DRAFT" | "PUBLISHED" | "UNPUBLISHED" | "CANCELLED";
  createdAt: string;
  updatedAt: string;
}

export interface EventPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface EventsResponse {
  success: boolean;
  message: string;
  data: {
    events: EventItem[];
    pagination: EventPagination;
  };
}

export interface EventResponse {
  success: boolean;
  message: string;
  data: {
    event: EventItem;
  };
}

export interface EventQueryParams {
  search?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
  sort?: "date_asc" | "date_desc" | "newest";
}