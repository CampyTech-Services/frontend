import { apiClient } from "@/shared/utils/client";

const tokenKey = "campytechStudentToken";

export function getStudentToken() {
  return window.localStorage.getItem(tokenKey);
}

export function setStudentToken(token) {
  if (token) {
    window.localStorage.setItem(tokenKey, token);
  } else {
    window.localStorage.removeItem(tokenKey);
  }
}

function withStudentToken(token = getStudentToken()) {
  return {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
}

export async function registerStudent(payload) {
  const response = await apiClient.post("/student-portal/auth/register", payload);
  if (response.data?.accessToken) {
    setStudentToken(response.data.accessToken);
  }
  return response.data;
}

export async function requestStudentEmailOtp(payload) {
  const response = await apiClient.post("/student-portal/auth/email-otp", payload);
  return response.data;
}

export async function loginStudent(payload) {
  const response = await apiClient.post("/student-portal/auth/login", payload);
  if (response.data?.accessToken) {
    setStudentToken(response.data.accessToken);
  }
  return response.data;
}

export async function getStudentProfile() {
  const response = await apiClient.get("/student-portal/me", withStudentToken());
  return response.data;
}

export async function submitAdmissionApplication(payload) {
  const response = await apiClient.post(
    "/student-portal/me/admission-applications",
    payload,
    withStudentToken(),
  );
  return response.data;
}

export async function getMyAdmissionApplications() {
  const response = await apiClient.get(
    "/student-portal/me/admission-applications",
    withStudentToken(),
  );
  return response.data;
}

export async function bookConsultation(payload) {
  const response = await apiClient.post(
    "/student-portal/me/consultations",
    payload,
    withStudentToken(),
  );
  return response.data;
}

export async function bookPublicConsultation(payload) {
  const response = await apiClient.post("/student-portal/consultations", payload);
  return response.data;
}

export async function createMarketplaceListing(payload) {
  const response = await apiClient.post(
    "/student-portal/me/marketplace",
    payload,
    withStudentToken(),
  );
  return response.data;
}

export async function getPublicMarketplaceListings() {
  const response = await apiClient.get("/student-portal/marketplace", {
    params: { page: 1, limit: 30 },
  });
  return response.data;
}

export async function getMyMarketplaceListings() {
  const response = await apiClient.get(
    "/student-portal/me/marketplace",
    withStudentToken(),
  );
  return response.data;
}

export async function createMarketplaceOrder(listingId, payload = {}) {
  const response = await apiClient.post(
    `/student-portal/me/marketplace/${listingId}/orders`,
    payload,
    withStudentToken(),
  );
  return response.data;
}

export async function getMyMarketplaceOrders() {
  const response = await apiClient.get(
    "/student-portal/me/marketplace/orders",
    withStudentToken(),
  );
  return response.data;
}

export async function getMyMarketplaceSales() {
  const response = await apiClient.get(
    "/student-portal/me/marketplace/sales",
    withStudentToken(),
  );
  return response.data;
}

export async function enrollCourse(courseId) {
  const response = await apiClient.post(
    `/student-portal/me/courses/${courseId}/enroll`,
    {},
    withStudentToken(),
  );
  return response.data;
}

export async function getSavedBlogsForStudent() {
  const response = await apiClient.get(
    "/student-portal/me/saved-blogs",
    withStudentToken(),
  );
  return response.data;
}

export async function saveBlogForStudent(blogId) {
  const response = await apiClient.post(
    `/student-portal/me/saved-blogs/${blogId}`,
    {},
    withStudentToken(),
  );
  return response.data;
}

export async function unsaveBlogForStudent(blogId) {
  const response = await apiClient.delete(
    `/student-portal/me/saved-blogs/${blogId}`,
    withStudentToken(),
  );
  return response.data;
}
