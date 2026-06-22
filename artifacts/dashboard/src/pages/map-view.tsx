import { useEffect, useState } from "react";
import { useCity } from "@/hooks/use-city";
import { useGetCityWards, useListCities } from "@workspace/api-client-react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import { getAqiColor } from "@/lib/aqi";
import { Card } from "@/components/ui/card";
import { Car, Construction, Factory, Flame, Filter, RadioReceiver } from "lucide-react";
import { Badge } from "@/components/ui/badge";

function MapUpdater({ centerLat, centerLng }: { centerLat: number, centerLng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([centerLat, centerLng], 12);
  }, [centerLat, centerLng, map]);
  return null;
}

const SourceIcon = ({ source, className }: { source: string, className?: string }) => {
  switch (source) {
    case 'traffic': return <Car className={className} />;
    case 'construction': return <Construction className={className} />;
    case 'industrial': return <Factory className={className} />;
    case 'biomass': return <Flame className={className} />;
    default: return <Factory className={className} />;
  }
};

export default function MapView() {
  const { cityId } = useCity();
  const { data: cities } = useListCities();
  const city = cities?.find(c => c.id === cityId);
  const { data: wards, isLoading } = useGetCityWards(cityId || "", { query: { enabled: !!cityId } });
  const [filter, setFilter] = useState<string>("all");

  const filteredWards = wards?.filter(w => filter === "all" || w.dominantSource === filter) || [];

  const defaultCenter = city ? [city.centerLat, city.centerLng] : [28.6139, 77.2090];

  return (
    <div className="h-full w-full relative flex flex-col">
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] flex items-center gap-2 bg-white border border-border p-2 rounded-2xl shadow-md">
        <Filter className="w-4 h-4 text-muted-foreground mr-1" />
        {["all", "traffic", "construction", "industrial", "biomass"].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
              filter === f
                ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="flex-1 bg-muted relative z-0">
        <MapContainer 
          center={defaultCenter as [number, number]} 
          zoom={12} 
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
          />
          {city && <MapUpdater centerLat={city.centerLat} centerLng={city.centerLng} />}
          
          {filteredWards.map(ward => (
            <CircleMarker
              key={ward.id}
              center={[ward.lat, ward.lng]}
              radius={Math.max(8, ward.aqi / 20)}
              pathOptions={{
                fillColor: getAqiColor(ward.aqiCategory),
                fillOpacity: 0.7,
                color: ward.isRealData ? '#ffffff' : getAqiColor(ward.aqiCategory),
                weight: ward.isRealData ? 2 : 1,
              }}
            >
              <Popup className="custom-popup">
                <div className="p-1 min-w-[240px]">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-sm m-0 leading-tight">{ward.name}</h3>
                      {ward.isRealData && (
                        <div className="flex items-center gap-1 mt-1 text-[10px] text-primary uppercase font-mono tracking-wider">
                          <RadioReceiver className="w-3 h-3" /> Live Sensor
                        </div>
                      )}
                    </div>
                    <div className="px-2 py-1 rounded text-xs font-bold font-mono" style={{ backgroundColor: getAqiColor(ward.aqiCategory), color: '#fff' }}>
                      {ward.aqi}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mb-3 bg-muted p-2 rounded">
                    <div>
                      <div className="text-[10px] text-muted-foreground uppercase">PM2.5</div>
                      <div className="font-mono text-sm">{ward.pm25} µg/m³</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-muted-foreground uppercase">PM10</div>
                      <div className="font-mono text-sm">{ward.pm10} µg/m³</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-medium flex items-center gap-2">
                      <SourceIcon source={ward.dominantSource} className="w-4 h-4 text-muted-foreground" />
                      Dominant: <span className="capitalize">{ward.dominantSource}</span>
                    </div>
                    
                    <div className="h-2 w-full flex rounded overflow-hidden">
                      <div style={{ width: `${ward.sourceBreakdown.traffic}%` }} className="bg-blue-500" title={`Traffic ${ward.sourceBreakdown.traffic}%`} />
                      <div style={{ width: `${ward.sourceBreakdown.construction}%` }} className="bg-orange-500" title={`Construction ${ward.sourceBreakdown.construction}%`} />
                      <div style={{ width: `${ward.sourceBreakdown.industrial}%` }} className="bg-purple-500" title={`Industrial ${ward.sourceBreakdown.industrial}%`} />
                      <div style={{ width: `${ward.sourceBreakdown.biomass}%` }} className="bg-red-500" title={`Biomass ${ward.sourceBreakdown.biomass}%`} />
                    </div>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
