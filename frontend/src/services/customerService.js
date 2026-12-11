import { customerApi } from "./api.js";
export const customerService = {
    getAll: async () => (await customerApi.get("/customers")).data,
};
