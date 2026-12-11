import { reviewApi } from "./api.js";
export const reviewService = {
    getAll: async (filters = {}) => (await reviewApi.get("/reviews", { params: filters })).data,
    create: async (review) => (await reviewApi.post("/reviews", review)).data,
    update: async (id, review) => (await reviewApi.put(`/reviews/${id}`, review)).data,
    moderate: async (id, moderation) => (await reviewApi.patch(`/reviews/${id}/moderation`, moderation)).data,
    delete: async (id) => {
        await reviewApi.delete(`/reviews/${id}`);
    },
};
