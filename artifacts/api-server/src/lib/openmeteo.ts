import { logger } from "./logger";

export interface OpenMeteoCurrentAQ {
  pm25: number;
  pm10: number;
  no2: number | null;
}

export interface OpenMeteoWeather {
  temperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
}

export interface OpenMeteoForecastHour {
  time: string;
  pm25: number;
  pm10: number;
  windSpeed: number;
  windDirection: number;
}

const AQ_BASE = "https://air-quality-api.open-meteo.com/v1/air-quality";
const FORECAST_BASE = "https://api.open-meteo.com/v1/forecast";

async function safeFetch(url: string): Promise<unknown> {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return res.json();
}

export async function fetchCurrentAQ(lat: number, lng: number): Promise<OpenMeteoCurrentAQ | null> {
  try {
    const url = `${AQ_BASE}?latitude=${lat}&longitude=${lng}&current=pm2_5,pm10,nitrogen_dioxide&timezone=auto`;
    const data = (await safeFetch(url)) as {
      current?: { pm2_5?: number; pm10?: number; nitrogen_dioxide?: number };
    };
    const c = data.current;
    if (!c) return null;
    return {
      pm25: Math.round((c.pm2_5 ?? 30) * 10) / 10,
      pm10: Math.round((c.pm10 ?? 55) * 10) / 10,
      no2: c.nitrogen_dioxide != null ? Math.round(c.nitrogen_dioxide * 10) / 10 : null,
    };
  } catch (err) {
    logger.warn({ err }, "fetchCurrentAQ failed, using fallback");
    return null;
  }
}

export async function fetchWeather(lat: number, lng: number): Promise<OpenMeteoWeather | null> {
  try {
    const url = `${FORECAST_BASE}?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m&timezone=auto`;
    const data = (await safeFetch(url)) as {
      current?: {
        temperature_2m?: number;
        relative_humidity_2m?: number;
        wind_speed_10m?: number;
        wind_direction_10m?: number;
      };
    };
    const c = data.current;
    if (!c) return null;
    return {
      temperature: Math.round((c.temperature_2m ?? 28) * 10) / 10,
      humidity: Math.round(c.relative_humidity_2m ?? 65),
      windSpeed: Math.round((c.wind_speed_10m ?? 12) * 10) / 10,
      windDirection: Math.round(c.wind_direction_10m ?? 180),
    };
  } catch (err) {
    logger.warn({ err }, "fetchWeather failed, using fallback");
    return null;
  }
}

export async function fetchAQForecast(lat: number, lng: number): Promise<OpenMeteoForecastHour[] | null> {
  try {
    const url = `${AQ_BASE}?latitude=${lat}&longitude=${lng}&hourly=pm2_5,pm10&forecast_days=2&timezone=auto`;
    const windUrl = `${FORECAST_BASE}?latitude=${lat}&longitude=${lng}&hourly=wind_speed_10m,wind_direction_10m&forecast_days=2&timezone=auto`;

    const [aqData, windData] = await Promise.all([
      safeFetch(url) as Promise<{
        hourly?: { time?: string[]; pm2_5?: number[]; pm10?: number[] };
      }>,
      safeFetch(windUrl) as Promise<{
        hourly?: { wind_speed_10m?: number[]; wind_direction_10m?: number[] };
      }>,
    ]);

    const times = (aqData as { hourly?: { time?: string[] } }).hourly?.time ?? [];
    const pm25s = (aqData as { hourly?: { pm2_5?: number[] } }).hourly?.pm2_5 ?? [];
    const pm10s = (aqData as { hourly?: { pm10?: number[] } }).hourly?.pm10 ?? [];
    const winds = (windData as { hourly?: { wind_speed_10m?: number[] } }).hourly?.wind_speed_10m ?? [];
    const windDirs = (windData as { hourly?: { wind_direction_10m?: number[] } }).hourly?.wind_direction_10m ?? [];

    const now = new Date();
    const results: OpenMeteoForecastHour[] = [];

    for (let i = 0; i < Math.min(times.length, 48); i++) {
      const t = new Date(times[i]);
      if (t < now) continue;
      if (results.length >= 24) break;
      results.push({
        time: times[i],
        pm25: Math.round((pm25s[i] ?? 30) * 10) / 10,
        pm10: Math.round((pm10s[i] ?? 55) * 10) / 10,
        windSpeed: Math.round((winds[i] ?? 10) * 10) / 10,
        windDirection: Math.round(windDirs[i] ?? 180),
      });
    }

    return results.length > 0 ? results : null;
  } catch (err) {
    logger.warn({ err }, "fetchAQForecast failed, using fallback");
    return null;
  }
}
