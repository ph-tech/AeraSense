import { Router, type IRouter } from "express";
import { CITY_MAP, WARD_NAMES, aqiCategory } from "../lib/cities";
import { fetchCurrentAQ } from "../lib/openmeteo";
import type { SourceType } from "../lib/cities";

const router: IRouter = Router();

router.get("/cities/:cityId/enforcement", async (req, res): Promise<void> => {
  const cityId = Array.isArray(req.params.cityId) ? req.params.cityId[0] : req.params.cityId;
  const city = CITY_MAP.get(cityId);
  if (!city) {
    res.status(404).json({ error: "City not found" });
    return;
  }

  const aq = await fetchCurrentAQ(city.openMeteoLat, city.openMeteoLng);
  const basePm25 = aq?.pm25 ?? cityFallbackPm25(cityId);

  const names = WARD_NAMES[cityId] ?? [];
  const priorities = generateEnforcementList(cityId, names, basePm25);

  res.json(priorities);
});

function cityFallbackPm25(cityId: string): number {
  const fallbacks: Record<string, number> = { delhi: 85, chennai: 42, bengaluru: 48 };
  return fallbacks[cityId] ?? 50;
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

function pm25ToAqi(pm25: number): number {
  if (pm25 <= 12) return Math.round((pm25 / 12) * 50);
  if (pm25 <= 35.4) return Math.round(50 + ((pm25 - 12) / (35.4 - 12)) * 50);
  if (pm25 <= 55.4) return Math.round(100 + ((pm25 - 35.4) / (55.4 - 35.4)) * 50);
  if (pm25 <= 150.4) return Math.round(150 + ((pm25 - 55.4) / (150.4 - 55.4)) * 100);
  if (pm25 <= 250.4) return Math.round(250 + ((pm25 - 150.4) / (250.4 - 150.4)) * 100);
  return Math.min(500, Math.round(350 + ((pm25 - 250.4) / 100) * 150));
}

const SOURCE_REASONS: Record<SourceType, string[]> = {
  construction: [
    "Active construction site with no dust suppression systems detected",
    "Major excavation activity observed — no water sprinkling compliance",
    "Multi-storey residential project generating persistent PM10 spike",
    "Demolition work generating above-threshold particulate cloud",
  ],
  industrial: [
    "Stack emissions exceeding CPCB norms during peak hours",
    "Industrial cluster shows PM2.5 dispersion plume towards residential zone",
    "Unscheduled combustion event detected in emission signature",
    "Factory operating beyond permitted hours per permit conditions",
  ],
  traffic: [
    "High-density truck corridor contributing disproportionate NOx and PM load",
    "Traffic bottleneck creating idling emission hotspot",
    "Diesel vehicle concentration elevated — BSIV compliance check advised",
    "Intersection shows persistent CO and NO2 signature during peak hours",
  ],
  biomass: [
    "Open burning event detected via satellite AOD anomaly",
    "Agricultural residue burning confirmed in emission inventory cross-check",
    "Waste burning site active per wind trajectory back-calculation",
    "Biomass combustion signature at boundary — field verification needed",
  ],
};

const SITE_NAMES: Record<SourceType, string[]> = {
  construction: [
    "Metro Rail Phase 4 Corridor", "Residential Complex Block D", "Flyover Expansion Project",
    "Commercial Tower Site", "Road Widening Project",
  ],
  industrial: [
    "Industrial Estate Zone A", "Chemical Processing Unit", "Textile Mill Cluster",
    "Power Plant Auxiliary", "Paint Manufacturing Unit",
  ],
  traffic: [
    "Ring Road Segment 3", "City Bypass Interchange", "Commercial District Junction",
    "Freight Corridor Entry", "Bus Depot Approach Road",
  ],
  biomass: [
    "Peripheral Agricultural Zone", "Municipal Waste Staging Area",
    "Garbage Transfer Station", "Agricultural Field Block 7", null as unknown as string,
  ],
};

function generateEnforcementList(cityId: string, names: string[], basePm25: number) {
  const sources: SourceType[] = ["construction", "industrial", "traffic", "biomass"];
  const topN = Math.min(10, names.length);
  const picked = [];

  const cityCode = cityId.charCodeAt(0);

  for (let i = 0; i < topN; i++) {
    const seed = i * 31 + cityCode * 7;
    const r1 = seededRandom(seed);
    const r2 = seededRandom(seed + 11);
    const r3 = seededRandom(seed + 19);
    const r4 = seededRandom(seed + 29);

    const sourceType = sources[Math.floor(r1 * 4)];
    const wardIdx = Math.floor(r2 * names.length);
    const wardName = names[wardIdx] ?? names[0];
    const aqi = Math.round(basePm25 * (1.2 + r3 * 1.0));
    const contribution = Math.round(aqi * (0.3 + r4 * 0.4));
    const confidence = 0.55 + r1 * 0.42;

    const reasons = SOURCE_REASONS[sourceType];
    const reason = reasons[Math.floor(r3 * reasons.length)];

    const siteNamesForSource = SITE_NAMES[sourceType].filter(Boolean);
    const siteName = r2 > 0.3 ? siteNamesForSource[Math.floor(r2 * siteNamesForSource.length)] : null;

    const city = CITY_MAP.get(cityId)!;
    const latOffset = (r1 - 0.5) * 0.15;
    const lngOffset = (r2 - 0.5) * 0.15;

    picked.push({
      rank: i + 1,
      wardId: `${cityId}-ward-${wardIdx}`,
      wardName,
      cityId,
      sourceType,
      confidence: Math.round(confidence * 100) / 100,
      estimatedContribution: contribution,
      siteName: siteName ?? null,
      siteCount: 1 + Math.floor(r4 * 5),
      gpsLat: city.centerLat + latOffset,
      gpsLng: city.centerLng + lngOffset,
      currentAqi: Math.max(80, aqi),
      reason,
    });
  }

  return picked.sort((a, b) => b.currentAqi * b.confidence - a.currentAqi * a.confidence).map((p, i) => ({
    ...p,
    rank: i + 1,
  }));
}

export default router;
