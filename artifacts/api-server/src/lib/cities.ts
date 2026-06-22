export interface CityDef {
  id: string;
  name: string;
  state: string;
  centerLat: number;
  centerLng: number;
  wardCount: number;
  stationsCount: number;
  openMeteoLat: number;
  openMeteoLng: number;
}

export const CITIES: CityDef[] = [
  {
    id: "chennai",
    name: "Chennai",
    state: "Tamil Nadu",
    centerLat: 13.0827,
    centerLng: 80.2707,
    wardCount: 20,
    stationsCount: 5,
    openMeteoLat: 13.0827,
    openMeteoLng: 80.2707,
  },
  {
    id: "delhi",
    name: "Delhi",
    state: "Delhi NCT",
    centerLat: 28.6139,
    centerLng: 77.209,
    wardCount: 20,
    stationsCount: 8,
    openMeteoLat: 28.6139,
    openMeteoLng: 77.209,
  },
  {
    id: "bengaluru",
    name: "Bengaluru",
    state: "Karnataka",
    centerLat: 12.9716,
    centerLng: 77.5946,
    wardCount: 20,
    stationsCount: 4,
    openMeteoLat: 12.9716,
    openMeteoLng: 77.5946,
  },
];

export const CITY_MAP = new Map(CITIES.map((c) => [c.id, c]));

export const WARD_NAMES: Record<string, string[]> = {
  chennai: [
    "Anna Nagar", "T. Nagar", "Adyar", "Velachery", "Tambaram",
    "Porur", "Chromepet", "Perambur", "Tondiarpet", "Egmore",
    "Royapettah", "Mylapore", "Guindy", "Nungambakkam", "Kodambakkam",
    "Virugambakkam", "Valasaravakkam", "Alandur", "Sholinganallur", "Perungudi",
  ],
  delhi: [
    "Connaught Place", "Karol Bagh", "Rohini", "Dwarka", "Saket",
    "Lajpat Nagar", "Mayur Vihar", "Preet Vihar", "Janakpuri", "Pitampura",
    "Shahdara", "Wazirpur", "Okhla", "Anand Vihar", "Mundka",
    "Bawana", "Narela", "Alipur", "Mehrauli", "Vasant Kunj",
  ],
  bengaluru: [
    "Indiranagar", "Koramangala", "Whitefield", "Electronic City", "Hebbal",
    "Yeshwanthpur", "Jayanagar", "JP Nagar", "HSR Layout", "Marathahalli",
    "BTM Layout", "Rajajinagar", "Malleshwaram", "Basavanagudi", "Bellandur",
    "Sarjapur", "Bannerghatta", "Yelahanka", "KR Puram", "Bommanahalli",
  ],
};

export type SourceType = "traffic" | "construction" | "industrial" | "biomass";

export interface SourceBreakdown {
  traffic: number;
  construction: number;
  industrial: number;
  biomass: number;
}

export function aqiCategory(aqi: number): string {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Satisfactory";
  if (aqi <= 200) return "Moderate";
  if (aqi <= 300) return "Poor";
  if (aqi <= 400) return "Very Poor";
  return "Severe";
}

export function windDirectionLabel(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}
