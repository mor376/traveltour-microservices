import { reviewApi } from "./api.js";
export const reviewService = {
    getAll: async () => (await reviewApi.get("/reviews")).data,
};
