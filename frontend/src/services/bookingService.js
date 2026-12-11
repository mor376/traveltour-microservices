import { bookingApi } from "./api.js";
export const bookingService = {
    getAll: async () => (await bookingApi.get("/bookings")).data,
    getByEmail: async (email) => (await bookingApi.get("/bookings", { params: { email } })).data,
    create: async (booking) => (await bookingApi.post("/bookings", booking)).data,
    update: async (id, booking) => (await bookingApi.put(`/bookings/${id}`, booking)).data,
    delete: async (id) => {
        await bookingApi.delete(`/bookings/${id}`);
    },
};
