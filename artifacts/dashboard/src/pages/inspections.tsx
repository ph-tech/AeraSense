import { useState } from "react";
import { useCity } from "@/hooks/use-city";
import {
  useListInspections,
  useCreateInspection,
  getListInspectionsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Car, Hammer, Factory, Flame, ClipboardCheck, Plus, X } from "lucide-react";

const SEVERITY_META: Record<string, { label: string; bg: string; text: string; border: string }> = {
  critical: { label: "CRITICAL", bg: "bg-red-100", text: "text-red-700", border: "border-red-200" },
  high: { label: "HIGH", bg: "bg-orange-100", text: "text-orange-700", border: "border-orange-200" },
  medium: { label: "MEDIUM", bg: "bg-amber-100", text: "text-amber-700", border: "border-amber-200" },
  low: { label: "LOW", bg: "bg-gray-100", text: "text-gray-600", border: "border-gray-200" },
};

const SOURCE_META: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  traffic: { icon: Car, color: "#3b82f6", bg: "#eff6ff" },
  construction: { icon: Hammer, color: "#f97316", bg: "#fff7ed" },
  industrial: { icon: Factory, color: "#a855f7", bg: "#faf5ff" },
  biomass: { icon: Flame, color: "#ef4444", bg: "#fef2f2" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString([], {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

const inputClass = "w-full px-3 py-2.5 bg-white border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all placeholder:text-muted-foreground/50";

export default function Inspections() {
  const { cityId, cityName } = useCity();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const { data: inspections, isLoading } = useListInspections(
    { cityId: cityId || undefined },
    { query: { enabled: !!cityId } }
  );

  const createInspection = useCreateInspection({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListInspectionsQueryKey({ cityId: cityId || undefined }) });
        setShowForm(false);
        resetForm();
      },
    },
  });

  const [form, setForm] = useState({
    wardId: "",
    siteName: "",
    sourceType: "traffic" as "traffic" | "construction" | "industrial" | "biomass",
    findings: "",
    severity: "medium" as "low" | "medium" | "high" | "critical",
    officerName: "",
    actionTaken: "",
  });

  function resetForm() {
    setForm({ wardId: "", siteName: "", sourceType: "traffic", findings: "", severity: "medium", officerName: "", actionTaken: "" });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!cityId) return;
    createInspection.mutate({
      data: {
        ...form,
        cityId,
        actionTaken: form.actionTaken || null,
      },
    });
  }

  if (!cityId) return null;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
              <ClipboardCheck className="w-6 h-6 text-amber-600" />
            </div>
            <span>
              Field{" "}
              <span className="bg-gradient-to-r from-amber-600 to-orange-500 bg-clip-text text-transparent">Inspections</span>
            </span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {cityName} — Ground truth feedback from enforcement officers
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm hover:shadow-md ${
            showForm
              ? "bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200"
              : "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white"
          }`}
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Cancel" : "New Inspection"}
        </button>
      </div>

      {/* New inspection form */}
      {showForm && (
        <Card className="bg-white border-violet-200 shadow-sm rounded-2xl overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-violet-500 via-indigo-500 to-blue-500" />
          <CardHeader className="border-b border-border pb-4 pt-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-violet-100 flex items-center justify-center">
                <Plus className="w-3.5 h-3.5 text-violet-600" />
              </div>
              Submit Field Inspection
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5 bg-violet-50/30">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Ward ID</label>
                  <input
                    required
                    value={form.wardId}
                    onChange={(e) => setForm((f) => ({ ...f, wardId: e.target.value }))}
                    placeholder="e.g. chennai-ward-3"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Site Name</label>
                  <input
                    required
                    value={form.siteName}
                    onChange={(e) => setForm((f) => ({ ...f, siteName: e.target.value }))}
                    placeholder="Site or location name"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Source Type</label>
                  <select
                    value={form.sourceType}
                    onChange={(e) => setForm((f) => ({ ...f, sourceType: e.target.value as typeof form.sourceType }))}
                    className={inputClass}
                  >
                    <option value="traffic">Traffic</option>
                    <option value="construction">Construction</option>
                    <option value="industrial">Industrial</option>
                    <option value="biomass">Biomass</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Severity</label>
                  <select
                    value={form.severity}
                    onChange={(e) => setForm((f) => ({ ...f, severity: e.target.value as typeof form.severity }))}
                    className={inputClass}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Officer Name</label>
                  <input
                    required
                    value={form.officerName}
                    onChange={(e) => setForm((f) => ({ ...f, officerName: e.target.value }))}
                    placeholder="Inspecting officer"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Action Taken <span className="text-muted-foreground/50 normal-case font-normal">(optional)</span></label>
                  <input
                    value={form.actionTaken}
                    onChange={(e) => setForm((f) => ({ ...f, actionTaken: e.target.value }))}
                    placeholder="e.g. Issued notice, Shut down operations"
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Findings</label>
                <textarea
                  required
                  value={form.findings}
                  onChange={(e) => setForm((f) => ({ ...f, findings: e.target.value }))}
                  rows={3}
                  placeholder="Describe what was observed on site..."
                  className={`${inputClass} resize-none`}
                />
              </div>
              <div className="flex items-center gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => { setShowForm(false); resetForm(); }}
                  className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-white rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createInspection.isPending}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-xl text-sm font-semibold transition-all shadow-sm hover:shadow-md disabled:opacity-50"
                >
                  {createInspection.isPending ? "Submitting..." : "Submit Inspection"}
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Inspection log */}
      <Card className="bg-white border-border shadow-sm rounded-2xl overflow-hidden">
        <div className="h-1.5 bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400" />
        <CardHeader className="border-b border-border pb-3 pt-4">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Recent Inspections — {inspections?.length ?? 0} records
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-0">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-6 py-5 border-b border-border/50 animate-pulse">
                  <div className="flex gap-4">
                    <div className="w-11 h-11 bg-muted rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-48 bg-muted rounded-lg" />
                      <div className="h-3 w-64 bg-muted/60 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : inspections && inspections.length > 0 ? (
            <div>
              {inspections.map((inspection) => {
                const sev = SEVERITY_META[inspection.severity] ?? SEVERITY_META.low;
                const src = SOURCE_META[inspection.sourceType] ?? SOURCE_META.traffic;
                const SrcIcon = src.icon;

                return (
                  <div
                    key={inspection.id}
                    className="px-6 py-5 border-b border-border/50 hover:bg-amber-50/30 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className="flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: src.bg, border: `1px solid ${src.color}20` }}
                      >
                        <SrcIcon className="w-5 h-5" style={{ color: src.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-foreground">{inspection.siteName}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${sev.bg} ${sev.text} ${sev.border}`}>
                            {sev.label}
                          </span>
                          <span className="text-xs text-muted-foreground font-mono bg-muted/40 px-2 py-0.5 rounded-lg">{inspection.wardId}</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{inspection.findings}</p>
                        {inspection.actionTaken && (
                          <div className="mt-2 flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                            <p className="text-xs text-violet-600 font-semibold">Action: {inspection.actionTaken}</p>
                          </div>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground font-mono">
                          <span className="font-medium text-foreground/60">{inspection.officerName}</span>
                          <span>•</span>
                          <span>{formatDate(inspection.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center mx-auto mb-4">
                <ClipboardCheck className="w-8 h-8 text-amber-400" />
              </div>
              <p className="text-foreground/70 font-medium text-sm">No inspections submitted yet.</p>
              <p className="text-muted-foreground text-xs mt-1">Click "New Inspection" to submit the first field report.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
