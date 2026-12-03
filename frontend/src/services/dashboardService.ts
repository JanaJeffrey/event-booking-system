import api from "../lib/api";
import type { DashboardResponse } from "../types/dashboard";

export const getDashboardAnalytics = async (): Promise<DashboardResponse> => {
  const response = await api.get<DashboardResponse>("/dashboard");
  return response.data;
};