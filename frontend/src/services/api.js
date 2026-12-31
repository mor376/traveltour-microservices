import axios from "axios";
function createApi(baseURL, fallback) {
    const instance = axios.create({
        baseURL: baseURL || fallback,
        timeout: 10000,
    });
    instance.interceptors.response.use((response) => response, (error) => Promise.reject(createApiError(error)));
    return instance;
}
function createApiError(error) {
    const apiError = new Error(getApiErrorMessage(error));
    if (axios.isAxiosError(error)) {
        apiError.status = error.response?.status;
    }
    return apiError;
}
function getApiErrorMessage(error) {
    if (axios.isAxiosError(error)) {
        const data = error.response?.data;
        if (data?.errors) {
            return Object.values(data.errors).join("; ");
        }
        return data?.message || data?.detail || error.message || "Could not connect to the service.";
    }
    return error instanceof Error ? error.message : "The request could not be completed.";
}
const gatewayUrl = "http://localhost:8080/api";
export const tourApi = createApi(import.meta.env.VITE_TOUR_API_URL, `${gatewayUrl}/tours`);
export const bookingApi = createApi(import.meta.env.VITE_BOOKING_API_URL, `${gatewayUrl}/bookings`);
export const customerApi = createApi(import.meta.env.VITE_CUSTOMER_API_URL, `${gatewayUrl}/customers`);
export const reviewApi = createApi(import.meta.env.VITE_REVIEW_API_URL, `${gatewayUrl}/reviews`);
