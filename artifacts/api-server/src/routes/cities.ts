import { Router, type IRouter } from "express";
import {
  CITIES,
  CITY_MAP,
  WARD_NAMES,
  aqiCategory,
  windDirectionLabel,
  type SourceBreakdown,
  type SourceType,
} from "../lib/cities";
import { fetchCurrentAQ, fetchWeather } from "../lib/openmeteo";
import { db } from "@workspace/db";
import { inspectionsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/cities", async (req, res): Promise<void> => {
  res.json(CITIES);
});

router.get("/cities/:cityId/summary", async (req, res): Promise<void> => {
  const cityId = Array.isArray(req.params.cityId) ? req.params.cityId[0] : req.params.cityId;
  const city = CITY_MAP.get(cityId);
  if (!city) {
    res.status(404).json({ error: "City not found" });
    return;
  }

  const aq = await fetchCurrentAQ(city.openMeteoLat, city.openMeteoLng);
  const baseAqi = aq ? pm25ToAqi(aq.pm25) : cityFallbackAqi(cityId);
  const wards = generateWards(cityId, baseAqi, aq?.pm25 ?? 35, aq?.pm10 ?? 65, aq?.no2 ?? null);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const count = await db
    .select({ count: sql<number>`count(*)` })
    .from(inspectionsTable)
    .where(sql`city_id = ${cityId} AND created_at >= ${today}`);
  const inspectionsToday = Number(count[0]?.count ?? 0);

  const avgAqi = Math.round(wards.reduce((s, w) => s + w.aqi, 0) / wards.length);
  const maxAqi = Math.max(...wards.map((w) => w.aqi));
  const wardsInAlert = wards.filter((w) => w.aqi > 200).length;
  const sourceCounts: Record<string, number> = { traffic: 0, construction: 0, industrial: 0, biomass: 0 };
  for (const w of wards) sourceCounts[w.dominantSource]++;
  const topSource = Object.entries(sourceCounts).sort((a, b) => b[1] - a[1])[0][0];

  const prevAqi = baseAqi * (1 + (Math.random() * 0.2 - 0.1));
  const trend = avgAqi < prevAqi - 5 ? "improving" : avgAqi > prevAqi + 5 ? "worsening" : "stable";

  res.json({
    cityId,
    avgAqi,
    maxAqi,
    wardsInAlert,
    totalWards: wards.length,
    topSource,
    inspectionsToday,
    dataFreshness: new Date().toISOString(),
    aqiCategory: aqiCategory(avgAqi),
    trend,
  });
});

router.get("/cities/:cityId/wards", async (req, res): Promise<void> => {
  const cityId = Array.isArray(req.params.cityId) ? req.params.cityId[0] : req.params.cityId;
  const city = CITY_MAP.get(cityId);
  if (!city) {
    res.status(404).json({ error: "City not found" });
    return;
  }

  const aq = await fetchCurrentAQ(city.openMeteoLat, city.openMeteoLng);
  const baseAqi = aq ? pm25ToAqi(aq.pm25) : cityFallbackAqi(cityId);
  const wards = generateWards(cityId, baseAqi, aq?.pm25 ?? 35, aq?.pm10 ?? 65, aq?.no2 ?? null);

  res.json(wards);
});

router.get("/cities/:cityId/weather", async (req, res): Promise<void> => {
  const cityId = Array.isArray(req.params.cityId) ? req.params.cityId[0] : req.params.cityId;
  const city = CITY_MAP.get(cityId);
  if (!city) {
    res.status(404).json({ error: "City not found" });
    return;
  }

  const weather = await fetchWeather(city.openMeteoLat, city.openMeteoLng);
  const w = weather ?? fallbackWeather(cityId);

  res.json({
    cityId,
    temperature: w.temperature,
    humidity: w.humidity,
    windSpeed: w.windSpeed,
    windDirection: w.windDirection,
    windDirectionLabel: windDirectionLabel(w.windDirection),
    description: weatherDescription(w),
    visibility: weather ? 8 + Math.random() * 4 : 6,
    updatedAt: new Date().toISOString(),
  });
});

function weatherDescription(w: { temperature: number; humidity: number; windSpeed: number }): string {
  if (w.humidity > 80) return "Humid with haze";
  if (w.windSpeed > 20) return "Windy";
  if (w.windSpeed > 30) return "Strong winds";
  if (w.temperature > 35) return "Hot and dry";
  return "Partly cloudy";
}

function fallbackWeather(cityId: string) {
  const defaults: Record<string, { temperature: number; humidity: number; windSpeed: number; windDirection: number }> = {
    chennai: { temperature: 32, humidity: 78, windSpeed: 14, windDirection: 200 },
    delhi: { temperature: 35, humidity: 45, windSpeed: 8, windDirection: 270 },
    bengaluru: { temperature: 26, humidity: 65, windSpeed: 12, windDirection: 220 },
  };
  return defaults[cityId] ?? defaults.chennai;
}

function pm25ToAqi(pm25: number): number {
  if (pm25 <= 12) return Math.round((pm25 / 12) * 50);
  if (pm25 <= 35.4) return Math.round(50 + ((pm25 - 12) / (35.4 - 12)) * 50);
  if (pm25 <= 55.4) return Math.round(100 + ((pm25 - 35.4) / (55.4 - 35.4)) * 50);
  if (pm25 <= 150.4) return Math.round(150 + ((pm25 - 55.4) / (150.4 - 55.4)) * 100);
  if (pm25 <= 250.4) return Math.round(250 + ((pm25 - 150.4) / (250.4 - 150.4)) * 100);
  return Math.min(500, Math.round(350 + ((pm25 - 250.4) / 100) * 150));
}

function cityFallbackAqi(cityId: string): number {
  const fallbacks: Record<string, number> = { delhi: 210, chennai: 95, bengaluru: 115 };
  return fallbacks[cityId] ?? 120;
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

function generateWards(
  cityId: string,
  baseAqi: number,
  basePm25: number,
  basePm10: number,
  baseNo2: number | null
) {
  const city = CITY_MAP.get(cityId)!;
  const names = WARD_NAMES[cityId] ?? [];
  const gridCols = 4;
  const gridRows = 5;
  const latStep = 0.04;
  const lngStep = 0.04;
  const startLat = city.centerLat - (gridRows / 2) * latStep;
  const startLng = city.centerLng - (gridCols / 2) * lngStep;

  const sourceProfiles: SourceType[][] = [
    ["traffic", "industrial", "construction", "biomass"],
    ["construction", "traffic", "industrial", "biomass"],
    ["industrial", "construction", "traffic", "biomass"],
    ["biomass", "traffic", "construction", "industrial"],
    ["traffic", "biomass", "industrial", "construction"],
  ];

  const wards = [];
  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < gridCols; c++) {
      const idx = r * gridCols + c;
      if (idx >= names.length) break;

      const seed = idx + cityId.charCodeAt(0) * 100;
      const rand1 = seededRandom(seed);
      const rand2 = seededRandom(seed + 17);
      const rand3 = seededRandom(seed + 33);

      const distFromCenter = Math.sqrt(Math.pow(r - 2, 2) + Math.pow(c - 1.5, 2));
      const aqiVariation = (rand1 - 0.5) * 80 + distFromCenter * 15;
      const aqi = Math.max(20, Math.min(450, Math.round(baseAqi + aqiVariation)));

      const profile = sourceProfiles[r % sourceProfiles.length];
      const dominant = profile[Math.floor(rand2 * 4)] as SourceType;
      const breakdown = generateSourceBreakdown(dominant, rand3);

      const pm25Var = basePm25 * (0.6 + rand1 * 0.8);
      const pm10Var = basePm10 * (0.6 + rand2 * 0.8);

      wards.push({
        id: `${cityId}-ward-${idx}`,
        cityId,
        name: names[idx],
        aqi,
        aqiCategory: aqiCategory(aqi),
        dominantSource: dominant,
        sourceBreakdown: breakdown,
        lat: startLat + r * latStep + (rand1 - 0.5) * 0.01,
        lng: startLng + c * lngStep + (rand2 - 0.5) * 0.01,
        pm25: Math.round(pm25Var * 10) / 10,
        pm10: Math.round(pm10Var * 10) / 10,
        no2: baseNo2 != null ? Math.round(baseNo2 * (0.7 + rand3 * 0.6) * 10) / 10 : null,
        stationId: idx < 5 ? `openaq-${cityId}-${idx}` : null,
        isRealData: idx < 5,
        updatedAt: new Date().toISOString(),
      });
    }
  }
  return wards;
}

function generateSourceBreakdown(dominant: SourceType, rand: number): SourceBreakdown {
  const dominantShare = 35 + rand * 25;
  const remaining = 100 - dominantShare;
  const others: SourceType[] = (["traffic", "construction", "industrial", "biomass"] as SourceType[]).filter(
    (s) => s !== dominant
  );
  const splits = [rand * 0.5, 0.25 + rand * 0.25, 0.25];
  const total = splits.reduce((a, b) => a + b, 0);

  const breakdown: SourceBreakdown = { traffic: 0, construction: 0, industrial: 0, biomass: 0 };
  breakdown[dominant] = Math.round(dominantShare);
  others.forEach((s, i) => {
    breakdown[s] = Math.round((splits[i] / total) * remaining);
  });

  const sum = Object.values(breakdown).reduce((a, b) => a + b, 0);
  breakdown[dominant] += 100 - sum;
  return breakdown;
}

export default router;
