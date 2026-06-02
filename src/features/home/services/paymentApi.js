import { apiClient } from "@/shared/utils/client";

export async function initiateSquadPayment(payload) {
  const response = await apiClient.post("/payments/squad/initiate", payload);
  return response.data;
}

export async function getPaymentStatus(reference) {
  const response = await apiClient.get(
    `/payments/${encodeURIComponent(reference)}/status`,
  );
  return response.data;
}

export async function verifySquadPayment(reference) {
  const response = await apiClient.get(
    `/payments/squad/verify/${encodeURIComponent(reference)}`,
  );
  return response.data;
}
