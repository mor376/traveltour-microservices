export function getTourImageName(imageUrl) {
  try {
    const url = new URL(imageUrl, "https://traveltour.local");
    const name = url.pathname.split("/").filter(Boolean).pop();
    return name ? decodeURIComponent(name) : "Hình ảnh tour";
  } catch {
    return "Hình ảnh tour";
  }
}

export function filterTourImages(images, {
  search = "",
  tourId = "",
  tab = "all",
  featuredOnly = false,
  sortOrder = "newest"
} = {}) {
  const query = search.trim().toLocaleLowerCase("vi");
  return images
    .filter((image) => {
      if (tourId && String(image.tourId) !== String(tourId)) return false;
      if (tab === "thumbnail" && !image.isThumbnail) return false;
      if (tab === "other" && image.isThumbnail) return false;
      if (featuredOnly && !image.isThumbnail) return false;
      if (!query) return true;

      const searchableText = [
        image.tourName,
        getTourImageName(image.imageUrl),
        image.imageUrl,
        image.id
      ].join(" ").toLocaleLowerCase("vi");
      return searchableText.includes(query);
    })
    .sort((left, right) => {
      const idDifference = Number(left.id) - Number(right.id);
      return sortOrder === "oldest" ? idDifference : -idDifference;
    });
}
