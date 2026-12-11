import { tourApi } from "./api.js";
export const tourService = {
    getAll: async () => (await tourApi.get("/tours")).data,
    getById: async (id) => (await tourApi.get(`/tours/${id}`)).data,
    create: async (tour) => (await tourApi.post("/tours", tour)).data,
    update: async (id, tour) => (await tourApi.put(`/tours/${id}`, tour)).data,
    delete: async (id) => {
        await tourApi.delete(`/tours/${id}`);
    },
    getCategories: async () => (await tourApi.get("/categories")).data,
    createCategory: async (category) => (await tourApi.post("/categories", category)).data,
    updateCategory: async (id, category) => (await tourApi.put(`/categories/${id}`, category)).data,
    deleteCategory: async (id) => {
        await tourApi.delete(`/categories/${id}`);
    },
    getDestinations: async () => (await tourApi.get("/destinations")).data,
    createDestination: async (destination) => (await tourApi.post("/destinations", destination)).data,
    updateDestination: async (id, destination) => (await tourApi.put(`/destinations/${id}`, destination)).data,
    deleteDestination: async (id) => {
        await tourApi.delete(`/destinations/${id}`);
    },
    getImages: async (tourId) => (await tourApi.get(`/tours/${tourId}/images`)).data,
    createImage: async (tourId, image) => (await tourApi.post(`/tours/${tourId}/images`, image)).data,
    updateImage: async (id, image) => (await tourApi.put(`/tour-images/${id}`, image)).data,
    deleteImage: async (id) => {
        await tourApi.delete(`/tour-images/${id}`);
    },
};
