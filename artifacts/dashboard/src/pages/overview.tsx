import { useCity } from "@/hooks/use-city";
import { useGetCitySummary, useGetCityWeather } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Wind, Droplets, Thermometer, AlertTriangle, CheckCircle2, Factory, TrendingDown, TrendingUp, Minus, Sparkles } from "lucide-react";
import { getAqiColor } from "@/lib/aqi";

const statCards = [
  {
    key: "aqi",
    gradient: "from-violet-500 to-indigo-500",
    lightBg: "bg-violet-50",
    border: "border-violet-200",
    iconBg: "bg-violet-100",
    iconColor: "text-violet-600",
  },
  {
    key: "alerts",
    gradient: "from-rose-500 to-orange-500",
    lightBg: "bg-rose-50",
    border: "border-rose-200",
    iconBg: "bg-rose-100",
    iconColor: "text-rose-600",
  },
  {
    key: "source",
    gradient: "from-amber-500 to-yellow-400",
    lightBg: "bg-amber-50",
    border: "border-amber-200",
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
  },
  {
    key: "inspections",
    gradient: "from-emerald-500 to-teal-500",
    lightBg: "bg-emerald-50",
    border: "border-emerald-200",
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
  },
];

export default function Overview() {
  const { cityId, cityName } = useCity();
  const { data: summary, isLoading: loadingSummary } = useGetCitySummary(cityId || "", { query: { enabled: !!cityId } });
  const { data: weather, isLoading: loadingWeather } = useGetCityWeather(cityId || "", { query: { enabled: !!cityId } });

  if (!cityId) return null;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Overview: <span className="bg-gradient-to-r from-violet-600 to-indigo-500 bg-clip-text text-transparent">{cityName}</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
            Live Intel Feed
          </p>
        </div>
        {summary && (
          <div className="text-right bg-white rounded-xl px-4 py-2.5 shadow-sm border border-border">
            <p className="text-xs text-muted-foreground">Last Updated</p>
            <p className="font-semibold text-sm">{new Date(summary.dataFreshness).toLocaleTimeString()}</p>
          </div>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* City AQI */}
        <div className={`rounded-2xl p-5 shadow-sm border ${statCards[0].lightBg} ${statCards[0].border} relative overflow-hidden`}>
          <div className={`absolute top-0 right-0 w-20 h-20 rounded-full bg-gradient-to-br ${statCards[0].gradient} opacity-10 translate-x-4 -translate-y-4`} />
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-violet-700/80">City AQI</span>
            <div className={`w-8 h-8 rounded-lg ${statCards[0].iconBg} flex items-center justify-center`}>
              <Activity className={`w-4 h-4 ${statCards[0].iconColor}`} />
            </div>
          </div>
          {loadingSummary ? (
            <div className="h-9 w-20 bg-violet-200/60 animate-pulse rounded-lg" />
          ) : (
            <div>
              <div className="text-4xl font-bold tabular-nums" style={{ color: summary?.aqiCategory ? getAqiColor(summary.aqiCategory) : "#6d28d9" }}>
                {summary?.avgAqi}
              </div>
              <div className="flex items-center gap-1 mt-1 text-sm text-violet-600 font-medium">
                {summary?.trend === 'worsening' && <TrendingUp className="w-3.5 h-3.5 text-rose-500" />}
                {summary?.trend === 'improving' && <TrendingDown className="w-3.5 h-3.5 text-emerald-500" />}
                {summary?.trend === 'stable' && <Minus className="w-3.5 h-3.5 text-amber-500" />}
                {summary?.aqiCategory}
              </div>
            </div>
          )}
        </div>

        {/* Wards in Alert */}
        <div className={`rounded-2xl p-5 shadow-sm border ${statCards[1].lightBg} ${statCards[1].border} relative overflow-hidden`}>
          <div className={`absolute top-0 right-0 w-20 h-20 rounded-full bg-gradient-to-br ${statCards[1].gradient} opacity-10 translate-x-4 -translate-y-4`} />
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-rose-700/80">Wards in Alert</span>
            <div className={`w-8 h-8 rounded-lg ${statCards[1].iconBg} flex items-center justify-center`}>
              <AlertTriangle className={`w-4 h-4 ${statCards[1].iconColor}`} />
            </div>
          </div>
          {loadingSummary ? (
            <div className="h-9 w-20 bg-rose-200/60 animate-pulse rounded-lg" />
          ) : (
            <div>
              <div className="text-4xl font-bold tabular-nums text-rose-600">
                {summary?.wardsInAlert}
                <span className="text-lg text-rose-400/70 font-normal ml-1">/ {summary?.totalWards}</span>
              </div>
              <div className="text-sm text-rose-500/80 mt-1 font-medium">active wards</div>
            </div>
          )}
        </div>

        {/* Dominant Source */}
        <div className={`rounded-2xl p-5 shadow-sm border ${statCards[2].lightBg} ${statCards[2].border} relative overflow-hidden`}>
          <div className={`absolute top-0 right-0 w-20 h-20 rounded-full bg-gradient-to-br ${statCards[2].gradient} opacity-10 translate-x-4 -translate-y-4`} />
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-amber-700/80">Dominant Source</span>
            <div className={`w-8 h-8 rounded-lg ${statCards[2].iconBg} flex items-center justify-center`}>
              <Factory className={`w-4 h-4 ${statCards[2].iconColor}`} />
            </div>
          </div>
          {loadingSummary ? (
            <div className="h-9 w-24 bg-amber-200/60 animate-pulse rounded-lg" />
          ) : (
            <div>
              <div className="text-2xl font-bold capitalize text-amber-700">{summary?.topSource}</div>
              <div className="text-sm text-amber-600/70 mt-1 font-medium">primary emitter</div>
            </div>
          )}
        </div>

        {/* Inspections Today */}
        <div className={`rounded-2xl p-5 shadow-sm border ${statCards[3].lightBg} ${statCards[3].border} relative overflow-hidden`}>
          <div className={`absolute top-0 right-0 w-20 h-20 rounded-full bg-gradient-to-br ${statCards[3].gradient} opacity-10 translate-x-4 -translate-y-4`} />
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-emerald-700/80">Inspections Today</span>
            <div className={`w-8 h-8 rounded-lg ${statCards[3].iconBg} flex items-center justify-center`}>
              <CheckCircle2 className={`w-4 h-4 ${statCards[3].iconColor}`} />
            </div>
          </div>
          {loadingSummary ? (
            <div className="h-9 w-16 bg-emerald-200/60 animate-pulse rounded-lg" />
          ) : (
            <div>
              <div className="text-4xl font-bold tabular-nums text-emerald-600">{summary?.inspectionsToday}</div>
              <div className="text-sm text-emerald-600/70 mt-1 font-medium">field reports</div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Weather */}
        <Card className="col-span-1 bg-white border-border shadow-sm rounded-2xl overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-sky-400 via-cyan-400 to-teal-400" />
          <CardHeader className="pb-3 pt-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-sky-100 flex items-center justify-center">
                <Wind className="w-4 h-4 text-sky-600" />
              </div>
              Atmospheric Conditions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loadingWeather ? (
              <div className="space-y-3">
                <div className="h-12 w-full bg-muted animate-pulse rounded-xl" />
                <div className="h-12 w-full bg-muted animate-pulse rounded-xl" />
                <div className="h-12 w-full bg-muted animate-pulse rounded-xl" />
              </div>
            ) : weather ? (
              <>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-orange-50 border border-orange-100">
                  <div className="w-9 h-9 rounded-lg bg-orange-100 flex items-center justify-center">
                    <Thermometer className="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-xs text-orange-600/70 font-medium">Temperature</p>
                    <p className="text-xl font-bold text-orange-700 tabular-nums">{weather.temperature}°C</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 border border-blue-100">
                  <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Droplets className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-xs text-blue-600/70 font-medium">Humidity</p>
                    <p className="text-xl font-bold text-blue-700 tabular-nums">{weather.humidity}%</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-teal-50 border border-teal-100">
                  <div className="w-9 h-9 rounded-lg bg-teal-100 flex items-center justify-center">
                    <Wind className="w-5 h-5 text-teal-500" />
                  </div>
                  <div>
                    <p className="text-xs text-teal-600/70 font-medium">Wind</p>
                    <p className="text-xl font-bold text-teal-700 tabular-nums">{weather.windSpeed} km/h <span className="text-sm font-normal text-teal-500">{weather.windDirectionLabel}</span></p>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-muted-foreground text-sm">No weather data available</p>
            )}
          </CardContent>
        </Card>

        {/* Daily Directive */}
        <Card className="col-span-1 lg:col-span-2 bg-white border-border shadow-sm rounded-2xl overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500" />
          <CardHeader className="pb-3 pt-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-violet-100 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-violet-600" />
              </div>
              Daily Directive
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground/80 leading-relaxed text-sm">
              Current atmospheric dispersion models indicate stagnation over the central and industrial zones for the next 12 hours.{" "}
              <span className="font-semibold text-foreground">Priority:</span> Deploy mobile enforcement units to the top 3 severe zones identified in the Enforcement view. Focus primarily on{" "}
              <span className="font-semibold text-violet-600 capitalize">{summary?.topSource}</span> emissions. All secondary units to remain on standby for rapid response to localized spikes.
            </p>

            <div className="mt-6 flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 px-4 py-2 bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-sm font-semibold">
                <AlertTriangle className="w-4 h-4" />
                {summary?.wardsInAlert} Severe Alerts
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                {summary?.inspectionsToday} Units Deployed
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
