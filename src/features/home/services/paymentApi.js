import { apiClient } from "@/shared/utils/client";

export async function initiateSquadPayment(payload) {
  const response = await apiClient.post("/payments/squad/initiate", payload);
  return response.data;
}
