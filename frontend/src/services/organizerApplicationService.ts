
import api from "../lib/api";

export type OrganizerApplicationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

export interface OrganizerApplicant {
  _id: string;
  fullName: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
}

export interface OrganizerApplication {
  _id: string;
  applicant: OrganizerApplicant;
  organizationName?: string;
  phone: string;
  website?: string;
  experience: string;
  reason: string;
  status: OrganizerApplicationStatus;
  reviewedBy?: {
    _id: string;
    fullName: string;
    email: string;
  };
  reviewedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface ApplicationsResponse {
  success: boolean;
  message: string;
  data: {
    applications: OrganizerApplication[];
    pagination: ApplicationPagination;
  };
}

interface ApplicationResponse {
  success: boolean;
  message: string;
  data: {
    application: OrganizerApplication;
  };
}

export const getOrganizerApplications = async (params: {
  page?: number;
  limit?: number;
  status?: OrganizerApplicationStatus;
}): Promise<ApplicationsResponse> => {
  const response = await api.get<ApplicationsResponse>(
    "/organizer-applications",
    { params }
  );

  return response.data;
};

export const getOrganizerApplication = async (
  applicationId: string
): Promise<ApplicationResponse> => {
  const response = await api.get<ApplicationResponse>(
    `/organizer-applications/${applicationId}`
  );

  return response.data;
};

export const reviewOrganizerApplication = async (
  applicationId: string,
  data: {
    action: "APPROVE" | "REJECT";
    rejectionReason?: string;
  }
): Promise<ApplicationResponse> => {
  const response = await api.patch<ApplicationResponse>(
    `/organizer-applications/${applicationId}/review`,
    data
  );

  return response.data;
};
