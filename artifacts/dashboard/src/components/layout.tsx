import { Link, useLocation } from "wouter";
import { useCity } from "@/hooks/use-city";
import { useListCities } from "@workspace/api-client-react";
import { Activity, Map as MapIcon, LineChart, ShieldAlert, ClipboardCheck, Building2, Wind } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { cityId, setCityId } = useCity();
  const { data: cities } = useListCities();

  const navItems = [
    { href: "/", label: "Overview", icon: Activity, color: "text-violet-300" },
    { href: "/map", label: "Geospatial", icon: MapIcon, color: "text-sky-300" },
    { href: "/forecast", label: "Forecast", icon: LineChart, color: "text-emerald-300" },
    { href: "/enforcement", label: "Enforcement", icon: ShieldAlert, color: "text-rose-300" },
    { href: "/inspections", label: "Inspections", icon: ClipboardCheck, color: "text-amber-300" },
  ];

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden text-foreground selection:bg-primary/20 selection:text-primary">
      {/* Sidebar */}
      <div className="w-64 flex flex-col z-20 bg-white border-r border-border shadow-sm">
        {/* Logo */}
        <div className="p-5 pb-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br from-violet-500 to-indigo-600 shadow-sm">
            <Wind className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none tracking-tight text-foreground">AeraSense</h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono mt-0.5">Command Center</p>
          </div>
        </div>

        {/* City selector */}
        <div className="px-4 pb-4">
          <p className="text-[10px] font-mono text-muted-foreground mb-2 uppercase tracking-wider">Active Region</p>
          <Select value={cityId || ""} onValueChange={setCityId}>
            <SelectTrigger className="w-full bg-muted/50 border-border text-foreground hover:bg-muted transition-colors">
              <div className="flex items-center gap-2">
                <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                <SelectValue placeholder="Select city..." />
              </div>
            </SelectTrigger>
            <SelectContent>
              {cities?.map(city => (
                <SelectItem key={city.id} value={city.id}>{city.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="mx-4 h-px bg-border mb-3" />

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-0.5">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all text-sm font-medium ${
                  isActive
                    ? "bg-gradient-to-r from-violet-50 to-indigo-50 text-violet-700 border border-violet-100"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                }`}>
                  <item.icon className={`w-4 h-4 flex-shrink-0 ${isActive ? item.color : ""}`} />
                  {item.label}
                  {isActive && <div className="ml-auto w-2 h-2 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500" />}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 pt-3">
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-50 border border-emerald-100">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-emerald-700 font-medium">System Operational</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <div className="flex-1 overflow-auto relative">
          {children}
        </div>
      </main>
    </div>
  );
}
