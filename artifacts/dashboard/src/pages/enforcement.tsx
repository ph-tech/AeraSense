import { useCity } from "@/hooks/use-city";
import { useGetEnforcementPriorities } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Car, Hammer, Factory, Flame, Copy, Download, ShieldAlert, MapPin } from "lucide-react";
import { getAqiColor } from "@/lib/aqi";

const SOURCE_META: Record<string, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  traffic: { icon: Car, color: "#3b82f6", bg: "#eff6ff", label: "Traffic" },
  construction: { icon: Hammer, color: "#f97316", bg: "#fff7ed", label: "Construction" },
  industrial: { icon: Factory, color: "#a855f7", bg: "#faf5ff", label: "Industrial" },
  biomass: { icon: Flame, color: "#ef4444", bg: "#fef2f2", label: "Biomass" },
};

const SEVERITY_THRESHOLDS = [
  { min: 300, label: "CRITICAL", bg: "bg-red-100", text: "text-red-700", border: "border-red-200" },
  { min: 200, label: "HIGH", bg: "bg-orange-100", text: "text-orange-700", border: "border-orange-200" },
  { min: 100, label: "MEDIUM", bg: "bg-amber-100", text: "text-amber-700", border: "border-amber-200" },
  { min: 0, label: "LOW", bg: "bg-gray-100", text: "text-gray-600", border: "border-gray-200" },
];

function getSeverity(aqi: number) {
  return SEVERITY_THRESHOLDS.find((t) => aqi >= t.min) ?? SEVERITY_THRESHOLDS[3];
}

function copyCoords(lat: number, lng: number) {
  navigator.clipboard.writeText(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
}

const RANK_COLORS = [
  "from-rose-500 to-pink-500",
  "from-orange-500 to-amber-500",
  "from-amber-500 to-yellow-400",
  "from-violet-500 to-purple-500",
  "from-blue-500 to-indigo-500",
];

export default function Enforcement() {
  const { cityId, cityName } = useCity();
  const { data: priorities, isLoading } = useGetEnforcementPriorities(cityId || "", {
    query: { enabled: !!cityId },
  });

  const handleExportCSV = () => {
    if (!priorities) return;
    const header = "Rank,Ward,Source,AQI,Contribution,Confidence,Sites,Lat,Lng,Reason\n";
    const rows = priorities
      .map(
        (p) =>
          `${p.rank},"${p.wardName}",${p.sourceType},${p.currentAqi},${p.estimatedContribution},${(p.confidence * 100).toFixed(0)}%,${p.siteCount},${p.gpsLat.toFixed(5)},${p.gpsLng.toFixed(5)},"${p.reason}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `enforcement-${cityId}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!cityId) return null;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-rose-600" />
            </div>
            <span>
              Enforcement{" "}
              <span className="bg-gradient-to-r from-rose-600 to-orange-500 bg-clip-text text-transparent">Priorities</span>
            </span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1 ml-13">
            {cityName} — Today's intervention targets, ranked by impact
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-xl text-sm font-semibold transition-all shadow-sm hover:shadow-md"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Source legend */}
      <div className="flex gap-3 flex-wrap">
        {Object.entries(SOURCE_META).map(([key, meta]) => (
          <div key={key} className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium border" style={{ background: meta.bg, color: meta.color, borderColor: meta.color + "30" }}>
            <meta.icon className="w-3.5 h-3.5" />
            {meta.label}
          </div>
        ))}
      </div>

      <Card className="bg-white border-border shadow-sm rounded-2xl overflow-hidden">
        <div className="h-1.5 bg-gradient-to-r from-rose-400 via-orange-400 to-amber-400" />
        <CardHeader className="border-b border-border pb-3 pt-4">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Priority Rankings — {new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-0">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="px-6 py-5 border-b border-border/50 animate-pulse">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 bg-muted rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-48 bg-muted rounded-lg" />
                      <div className="h-3 w-64 bg-muted/60 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : priorities && priorities.length > 0 ? (
            <div>
              {priorities.map((item) => {
                const meta = SOURCE_META[item.sourceType] ?? SOURCE_META.traffic;
                const severity = getSeverity(item.currentAqi);
                const SourceIcon = meta.icon;
                const rankGradient = RANK_COLORS[(item.rank - 1) % RANK_COLORS.length];

                return (
                  <div
                    key={item.rank}
                    className="px-6 py-5 border-b border-border/50 hover:bg-indigo-50/30 transition-colors group"
                  >
                    <div className="flex items-start gap-5">
                      {/* Rank badge */}
                      <div className={`flex-shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br ${rankGradient} flex items-center justify-center text-lg font-bold text-white shadow-sm`}>
                        {item.rank}
                      </div>

                      {/* Main info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-base text-foreground">{item.wardName}</span>

                          <div
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border"
                            style={{
                              backgroundColor: meta.bg,
                              color: meta.color,
                              borderColor: meta.color + "30",
                            }}
                          >
                            <SourceIcon className="w-3 h-3" />
                            {meta.label}
                          </div>

                          <div className={`px-2.5 py-1 rounded-full text-xs font-bold border ${severity.bg} ${severity.text} ${severity.border}`}>
                            {severity.label}
                          </div>

                          {item.siteName && (
                            <span className="text-xs text-muted-foreground font-mono truncate max-w-xs">
                              {item.siteName}
                            </span>
                          )}
                        </div>

                        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{item.reason}</p>

                        <div className="flex items-center gap-5 mt-3 flex-wrap text-xs text-muted-foreground font-mono">
                          <div className="flex items-center gap-1.5">
                            <span className="text-foreground/50">AQI</span>
                            <span
                              className="font-bold text-sm px-2 py-0.5 rounded-full"
                              style={{
                                color: getAqiColor(item.currentAqi > 300 ? "Very Poor" : item.currentAqi > 200 ? "Poor" : "Moderate"),
                                backgroundColor: getAqiColor(item.currentAqi > 300 ? "Very Poor" : item.currentAqi > 200 ? "Poor" : "Moderate") + "18",
                              }}
                            >
                              {item.currentAqi}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span className="text-foreground/50">Contribution</span>
                            <span className="text-orange-600 font-bold">+{item.estimatedContribution}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-foreground/50">Confidence</span>
                            <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${item.confidence * 100}%`,
                                  backgroundColor: item.confidence > 0.8 ? "#22c55e" : item.confidence > 0.6 ? "#f59e0b" : "#ef4444",
                                }}
                              />
                            </div>
                            <span className="text-foreground font-semibold">{(item.confidence * 100).toFixed(0)}%</span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span className="text-foreground/50">{item.siteCount} site{item.siteCount !== 1 ? "s" : ""}</span>
                          </div>
                        </div>
                      </div>

                      {/* GPS */}
                      <div className="flex-shrink-0">
                        <button
                          onClick={() => copyCoords(item.gpsLat, item.gpsLng)}
                          className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-indigo-600 transition-colors px-2.5 py-2 rounded-xl hover:bg-indigo-50 border border-transparent hover:border-indigo-100"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          {item.gpsLat.toFixed(4)}, {item.gpsLng.toFixed(4)}
                          <Copy className="w-3 h-3 ml-0.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center text-muted-foreground text-sm">
              No enforcement priorities available
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
