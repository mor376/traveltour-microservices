import { bookingApi } from "./api.js";
export const bookingService = {
    getAll: async () => (await bookingApi.get("/bookings")).data,
    getByEmail: async (email) => (await bookingApi.get("/bookings", { params: { email } })).data,
    syncCustomers: async () => (await bookingApi.post("/bookings/sync-customers")).data,
    syncCustomerProfile: async (customer) => {
        await bookingApi.put("/bookings/customer-profile", {
            customerId: customer.id,
            fullName: customer.fullName,
            email: customer.email,
            phone: customer.phone
        });
    },
    getPayments: async (bookingId) => (await bookingApi.get(`/bookings/${bookingId}/payments`)).data,
    create: async (booking) => (await bookingApi.post("/bookings", booking)).data,
    update: async (id, booking) => (await bookingApi.put(`/bookings/${id}`, booking)).data,
    delete: async (id) => {
        await bookingApi.delete(`/bookings/${id}`);
    },
};
