import { describe, expect, it } from "vitest";
import { filterTourImages, getTourImageName } from "./tourImageManagement.js";

const images = [
  { id: 8, tourId: 2, tourName: "Vịnh Hạ Long", imageUrl: "https://cdn.test/halong-kayak.jpg", isThumbnail: false },
  { id: 3, tourId: 1, tourName: "Tour Sa Pa", imageUrl: "https://cdn.test/sapa-cover.jpg", isThumbnail: true },
  { id: 5, tourId: 2, tourName: "Vịnh Hạ Long", imageUrl: "https://cdn.test/halong-cover.jpg", isThumbnail: true }
];

describe("filterTourImages", () => {
  it("filters by tour, filename, and thumbnail category", () => {
    expect(filterTourImages(images, { tourId: "2", tab: "thumbnail" }).map((image) => image.id)).toEqual([5]);
    expect(filterTourImages(images, { search: "kayak" }).map((image) => image.id)).toEqual([8]);
    expect(filterTourImages(images, { search: "sa pa" }).map((image) => image.id)).toEqual([3]);
  });

  it("applies featured-only filtering and sorts by image ID", () => {
    expect(filterTourImages(images, { featuredOnly: true }).map((image) => image.id)).toEqual([5, 3]);
    expect(filterTourImages(images, { sortOrder: "oldest" }).map((image) => image.id)).toEqual([3, 5, 8]);
  });
});

describe("getTourImageName", () => {
  it("extracts a readable filename and ignores URL query parameters", () => {
    expect(getTourImageName("https://cdn.test/sapa%20cover.jpg?size=large")).toBe("sapa cover.jpg");
    expect(getTourImageName("not a url")).toBe("not a url");
  });
});
