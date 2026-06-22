import { useCity } from "@/hooks/use-city";
import { useGetCityForecast, useGetCityWeather } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAqiColor } from "@/lib/aqi";
import { Badge } from "@/components/ui/badge";
import { Wind, TrendingUp, Clock, Database } from "lucide-react";

const AQI_BANDS = [
  { max: 50, label: "Good", color: "#22c55e" },
  { max: 100, label: "Satisfactory", color: "#84cc16" },
  { max: 200, label: "Moderate", color: "#f59e0b" },
  { max: 300, label: "Poor", color: "#f97316" },
  { max: 400, label: "Very Poor", color: "#ef4444" },
  { max: 500, label: "Severe", color: "#991b1b" },
];

function getBandColor(aqi: number): string {
  for (const band of AQI_BANDS) {
    if (aqi <= band.max) return band.color;
  }
  return "#991b1b";
}

function formatHour(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function Forecast() {
  const { cityId, cityName } = useCity();
  const { data: forecast, isLoading } = useGetCityForecast(cityId || "", {
    query: { enabled: !!cityId },
  });
  const { data: weather } = useGetCityWeather(cityId || "", {
    query: { enabled: !!cityId },
  });

  if (!cityId) return null;

  const hours = forecast?.hours ?? [];
  const maxAqi = hours.length ? Math.max(...hours.map((h) => h.aqi)) : 0;
  const chartHeight = 200;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            24-Hour{" "}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">Forecast</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{cityName} — AQI trajectory</p>
        </div>
        {forecast && (
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-xl border border-border text-xs font-medium text-muted-foreground shadow-sm">
              <Database className="w-3 h-3 text-emerald-500" />
              {forecast.dataSource}
            </span>
            <div className="text-right text-xs text-muted-foreground bg-white rounded-xl border border-border px-3 py-1.5 shadow-sm">
              Generated {new Date(forecast.generatedAt).toLocaleTimeString()}
            </div>
          </div>
        )}
      </div>

      {/* Stat cards */}
      {forecast && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-rose-200 shadow-sm overflow-hidden relative">
            <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-rose-400/10 translate-x-3 -translate-y-3" />
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-rose-100 flex items-center justify-center">
                <TrendingUp className="w-3.5 h-3.5 text-rose-500" />
              </div>
              <span className="text-sm text-rose-600/80 font-medium">Peak AQI</span>
            </div>
            <div className="text-4xl font-bold tabular-nums" style={{ color: getBandColor(forecast.peakAqi) }}>
              {forecast.peakAqi}
            </div>
            <div className="text-xs text-muted-foreground mt-1 font-mono">at {formatHour(forecast.peakHour)}</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-amber-200 shadow-sm overflow-hidden relative">
            <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-amber-400/10 translate-x-3 -translate-y-3" />
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
              </div>
              <span className="text-sm text-amber-600/80 font-medium">Peak Time</span>
            </div>
            <div className="text-xl font-bold font-mono text-amber-700">{formatDateTime(forecast.peakHour)}</div>
            <div className="text-xs text-muted-foreground mt-1">Worst exposure window</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-sky-200 shadow-sm overflow-hidden relative">
            <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-sky-400/10 translate-x-3 -translate-y-3" />
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-sky-100 flex items-center justify-center">
                <Wind className="w-3.5 h-3.5 text-sky-500" />
              </div>
              <span className="text-sm text-sky-600/80 font-medium">Avg Wind</span>
            </div>
            <div className="text-xl font-bold tabular-nums text-sky-700">
              {weather?.windSpeed ?? "—"} km/h
            </div>
            <div className="text-xs text-muted-foreground mt-1 font-mono">
              {weather?.windDirectionLabel ?? ""} — {weather?.description ?? ""}
            </div>
          </div>
        </div>
      )}

      {/* Chart card */}
      <Card className="bg-white border-border shadow-sm rounded-2xl overflow-hidden">
        <div className="h-1.5 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400" />
        <CardHeader className="pt-4">
          <CardTitle className="text-base font-semibold text-foreground">AQI Trajectory</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-52 w-full bg-muted animate-pulse rounded-xl" />
          ) : hours.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-muted-foreground text-sm">
              No forecast data available
            </div>
          ) : (
            <div className="relative">
              {/* Band legend */}
              <div className="flex gap-3 flex-wrap mb-4">
                {AQI_BANDS.map((b) => (
                  <div key={b.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: b.color }} />
                    {b.label}
                  </div>
                ))}
              </div>

              {/* SVG chart */}
              <div className="overflow-x-auto rounded-xl bg-gray-50/60 p-2">
                <svg
                  width={Math.max(600, hours.length * 28)}
                  height={chartHeight + 50}
                  className="font-mono"
                >
                  {/* Background bands */}
                  {AQI_BANDS.map((band, i) => {
                    const prevMax = i === 0 ? 0 : AQI_BANDS[i - 1].max;
                    const y = chartHeight - (band.max / 500) * chartHeight;
                    const h = (band.max - prevMax) / 500 * chartHeight;
                    return (
                      <rect
                        key={band.label}
                        x={0}
                        y={y}
                        width="100%"
                        height={h}
                        fill={band.color}
                        opacity={0.07}
                      />
                    );
                  })}

                  {/* Grid lines */}
                  {[50, 100, 200, 300, 400].map((v) => {
                    const y = chartHeight - (v / 500) * chartHeight;
                    return (
                      <g key={v}>
                        <line
                          x1={0}
                          y1={y}
                          x2="100%"
                          y2={y}
                          stroke="hsl(220 15% 80%)"
                          strokeWidth={1}
                          strokeDasharray="4 4"
                        />
                        <text x={4} y={y - 3} fill="hsl(220 15% 55%)" fontSize={9}>
                          {v}
                        </text>
                      </g>
                    );
                  })}

                  {/* AQI line */}
                  {hours.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="hsl(245 80% 58%)"
                      strokeWidth={2.5}
                      strokeLinejoin="round"
                      points={hours
                        .map((h, i) => {
                          const x = (i / (hours.length - 1)) * (Math.max(600, hours.length * 28) - 16) + 8;
                          const y = chartHeight - (h.aqi / 500) * chartHeight;
                          return `${x},${y}`;
                        })
                        .join(" ")}
                    />
                  )}

                  {/* Wind speed line */}
                  {hours.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="hsl(199 89% 48%)"
                      strokeWidth={1.5}
                      strokeDasharray="5 3"
                      opacity={0.55}
                      points={hours
                        .map((h, i) => {
                          const x = (i / (hours.length - 1)) * (Math.max(600, hours.length * 28) - 16) + 8;
                          const y = chartHeight - (Math.min(h.windSpeed, 80) / 80) * chartHeight;
                          return `${x},${y}`;
                        })
                        .join(" ")}
                    />
                  )}

                  {/* Data points */}
                  {hours.map((h, i) => {
                    const x = (i / (hours.length - 1)) * (Math.max(600, hours.length * 28) - 16) + 8;
                    const y = chartHeight - (h.aqi / 500) * chartHeight;
                    const isPeak = h.aqi === maxAqi;
                    return (
                      <g key={i}>
                        <circle
                          cx={x}
                          cy={y}
                          r={isPeak ? 7 : 4}
                          fill={getBandColor(h.aqi)}
                          stroke={isPeak ? "#fff" : "transparent"}
                          strokeWidth={isPeak ? 2.5 : 0}
                        />
                        {i % 3 === 0 && (
                          <text
                            x={x}
                            y={chartHeight + 20}
                            textAnchor="middle"
                            fill="hsl(220 15% 55%)"
                            fontSize={9}
                          >
                            {formatHour(h.hour)}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="flex items-center gap-5 mt-3 text-xs text-muted-foreground font-mono">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-0.5 bg-indigo-500 rounded" />
                  AQI forecast
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-0 border-t border-dashed border-sky-500 opacity-70" />
                  Wind speed (km/h)
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Hourly table */}
      <Card className="bg-white border-border shadow-sm rounded-2xl overflow-hidden">
        <div className="h-1.5 bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400" />
        <CardHeader className="pt-4">
          <CardTitle className="text-base font-semibold">Hourly Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground uppercase tracking-wider bg-muted/40">
                  <th className="text-left px-4 py-3 font-semibold">Time</th>
                  <th className="text-right px-4 py-3 font-semibold">AQI</th>
                  <th className="text-left px-4 py-3 font-semibold">Category</th>
                  <th className="text-right px-4 py-3 font-semibold">PM2.5</th>
                  <th className="text-right px-4 py-3 font-semibold">PM10</th>
                  <th className="text-right px-4 py-3 font-semibold">Wind km/h</th>
                </tr>
              </thead>
              <tbody>
                {hours.map((h, i) => (
                  <tr
                    key={i}
                    className={`border-b border-border/50 transition-colors hover:bg-indigo-50/50 ${
                      h.aqi === maxAqi ? "bg-rose-50/60" : ""
                    }`}
                  >
                    <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">
                      {formatDateTime(h.hour)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold font-mono tabular-nums" style={{ color: getBandColor(h.aqi) }}>
                      {h.aqi}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className="px-2 py-0.5 rounded-full text-xs font-semibold"
                        style={{ backgroundColor: getBandColor(h.aqi) + "20", color: getBandColor(h.aqi) }}
                      >
                        {h.aqiCategory}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-xs text-foreground/70">{h.pm25}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-xs text-foreground/70">{h.pm10}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-xs text-foreground/70">{h.windSpeed.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
