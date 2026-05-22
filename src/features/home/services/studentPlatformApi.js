import { apiClient } from "@/shared/utils/client";

export async function getStudentPlatformStatus(config = {}) {
  const response = await apiClient.get("/student-platform/status", config);
  return {
    ...response.data,
    enabled: Boolean(response.data?.enabled),
  };
}

export async function matchStudentOpportunities(payload, config = {}) {
  const response = await apiClient.post(
    "/student-platform/opportunities/match",
    payload,
    config,
  );
  return response.data;
}

export async function calculateAdmissionSuccess(payload, config = {}) {
  const response = await apiClient.post(
    "/student-platform/admission-score",
    payload,
    config,
  );
  return response.data;
}
