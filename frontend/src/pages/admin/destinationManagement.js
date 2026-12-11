const NORTH_PROVINCES = new Set([
  "bac giang", "bac kan", "cao bang", "dien bien", "ha giang", "ha nam", "ha noi",
  "hai duong", "hai phong", "hoa binh", "hung yen", "lai chau", "lang son", "lao cai",
  "nam dinh", "ninh binh", "phu tho", "quang ninh", "son la", "thai binh", "thai nguyen",
  "tuyen quang", "vinh phuc", "yen bai"
]);

const CENTRAL_PROVINCES = new Set([
  "binh dinh", "binh thuan", "dak lak", "da nang", "gia lai", "ha tinh", "khanh hoa",
  "kon tum", "lam dong", "nghe an", "ninh thuan", "phu yen", "quang binh", "quang nam",
  "quang ngai", "quang tri", "thanh hoa", "thua thien hue"
]);

const SOUTH_PROVINCES = new Set([
  "an giang", "ba ria - vung tau", "bac lieu", "ben tre", "binh duong", "binh phuoc",
  "ca mau", "can tho", "dong nai", "dong thap", "hau giang", "ho chi minh city",
  "kien giang", "long an", "soc trang", "tay ninh", "tien giang", "tra vinh", "vinh long"
]);

const REGION_ORDER = ["Miền Bắc", "Miền Trung", "Miền Nam", "Quốc tế", "Khác"];

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim()
    .toLocaleLowerCase("vi");
}

export function getDestinationRegion(destination) {
  const country = normalize(destination.country);
  if (country && country !== "vietnam" && country !== "viet nam") return "Quốc tế";
  if (!country) return "Khác";

  const province = normalize(destination.province || destination.name);
  if (NORTH_PROVINCES.has(province)) return "Miền Bắc";
  if (CENTRAL_PROVINCES.has(province)) return "Miền Trung";
  if (SOUTH_PROVINCES.has(province)) return "Miền Nam";
  return "Khác";
}

export function getDestinationTourCount(destination, tours) {
  return tours.filter((tour) => (
    String(tour.destinationId) === String(destination.id) && tour.status === "ACTIVE"
  )).length;
}

export function getDestinationRegions(destinations) {
  const regions = new Set(destinations.map(getDestinationRegion));
  return REGION_ORDER.filter((region) => regions.has(region));
}

export function getDestinationCountries(destinations) {
  return [...new Set(destinations.map((destination) => destination.country?.trim()).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right, "vi"));
}

export function filterAndSortDestinations(destinations, {
  region,
  country,
  sortBy,
  tours
}) {
  const filtered = destinations.filter((destination) => {
    if (region && getDestinationRegion(destination) !== region) return false;
    return !country || normalize(destination.country) === normalize(country);
  });

  return filtered.sort((left, right) => {
    if (sortBy === "name-asc") return left.name.localeCompare(right.name, "vi");
    if (sortBy === "name-desc") return right.name.localeCompare(left.name, "vi");

    const countDifference = getDestinationTourCount(left, tours) - getDestinationTourCount(right, tours);
    if (countDifference !== 0) return sortBy === "tours-asc" ? countDifference : -countDifference;
    return 0;
  });
}
