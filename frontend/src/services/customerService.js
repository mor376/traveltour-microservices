import { customerApi } from "./api.js";
export const customerService = {
    getAll: async () => (await customerApi.get("/customers")).data,
    getByEmail: async (email) => (await customerApi.get("/customers", { params: { email } })).data,
    create: async (customer) => (await customerApi.post("/customers", customer)).data,
    update: async (id, customer) => (await customerApi.put(`/customers/${id}`, customer)).data,
    delete: async (id) => {
        await customerApi.delete(`/customers/${id}`);
    },
};
