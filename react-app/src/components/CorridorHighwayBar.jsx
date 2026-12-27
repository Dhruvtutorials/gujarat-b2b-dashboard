import React, { useState } from 'react';
import { Navigation2, Milestone, ChevronRight, MapPin, Building2, Flame } from 'lucide-react';
import { CORRIDOR_CITIES, GUJARAT_CITIES } from '../data/leadsData';

export default function CorridorHighwayBar({ 
  selectedCity, 
  setSelectedCity, 
  onSelectCity,
  leads, 
  theme = 'dark' 
}) {
  const isDark = theme === 'dark';

  const cityLeadCount = leads.reduce((acc, lead) => {
    acc[lead.city] = (acc[lead.city] || 0) + 1;
    return acc;
  }, {});

  const stops = [
    { name: 'Surat', km: '105 KM', tag: 'Textiles & Diamonds (HQ)', top: true },
    { name: 'Ahmedabad', km: '380 KM', tag: 'Pharma & Mega Engineering (HQ)', top: true },
    { name: 'Vadodara', km: '255 KM', tag: 'Heavy Eng, Power & Switchgears' },
    { name: 'Rajkot', km: '560 KM', tag: 'CNC Machine Tools & Castings', top: true },
    { name: 'Morbi', km: '625 KM', tag: 'Ceramic Tiles & Sanitaryware', top: true },
    { name: 'Jamnagar', km: '650 KM', tag: 'Brass Parts & Components' },
    { name: 'Gandhinagar', km: '425 KM', tag: 'GIFT City & Electronic Hardware' },
    { name: 'Ankleshwar', km: '168 KM', tag: 'Bulk Drugs & Chemical Hub' },
    { name: 'Bharuch', km: '180 KM', tag: 'Chemicals & Synthetic Dyes' },
    { name: 'Dahej', km: '220 KM', tag: 'PCPIR Port & Petrochem SEZ' },
    { name: 'Anand', km: '300 KM', tag: 'Dairy Tech & Vitthal Udyognagar' },
    { name: 'Nadiad', km: '320 KM', tag: 'Tobacco & Pharma Machinery' },
    { name: 'Vapi', km: '0 KM', tag: 'Chemicals & Paper GIDC' },
    { name: 'Valsad', km: '30 KM', tag: 'Agro & Horticulture' },
    { name: 'Navsari', km: '70 KM', tag: 'Diamonds & Floriculture' },
    { name: 'Kim & Kosamba', km: '142 KM', tag: 'Corrugated Packaging' },
    { name: 'Karjan', km: '240 KM', tag: 'Cotton & Agro Ginning' },
    { name: 'Kalol & Chhatral', km: '405 KM', tag: 'Machinery & Tooling GIDC' },
    { name: 'Kheda & Bareja', km: '350 KM', tag: 'Logistics & Warehousing Park' },
  ];

  return (
    <div className={`w-full border-b px-3 sm:px-5 lg:px-6 py-2 backdrop-blur-xl relative z-20 transition-colors ${
      isDark 
        ? 'bg-[#080d19]/80 border-slate-800/70 text-slate-100' 
        : 'bg-white/85 border-slate-200/80 text-slate-800'
    }`}>
      <div className="w-full flex items-center gap-2 overflow-x-auto no-scrollbar touch-pan-x scroll-smooth">
        
        {/* Left label + All pill */}
        <div className={`flex items-center gap-2 shrink-0 pr-2.5 border-r ${
          isDark ? 'border-slate-800/80' : 'border-slate-200'
        }`}>
          <span className={`hidden sm:inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}>
            <Navigation2 className="w-3 h-3 text-blue-400 rotate-45" />
            <span>Corridor</span>
          </span>

          <button
            onClick={() => setSelectedCity('all')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all border shrink-0 tabular-nums ${
              selectedCity === 'all'
                ? 'bg-blue-600 text-white border-blue-500 shadow-sm shadow-blue-600/25'
                : isDark 
                  ? 'bg-slate-900/70 border-slate-800 text-slate-300 hover:text-white hover:border-slate-700' 
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            All <span className="opacity-75 ml-0.5">{leads.length}</span>
          </button>
        </div>

        {/* Sleek City Pill Chain */}
        <div className="flex items-center gap-1.5 shrink-0">
          {stops.map((stop) => {
            const count = cityLeadCount[stop.name] || 0;
            const isSelected = selectedCity.toLowerCase() === stop.name.toLowerCase();

            return (
              <button
                key={stop.name}
                onClick={() => onSelectCity(stop.name)}
                className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium transition-all duration-150 shrink-0 ${
                  isSelected
                    ? 'bg-blue-600 border-blue-500 text-white font-semibold shadow-sm shadow-blue-600/30'
                    : isDark
                      ? 'bg-slate-900/60 hover:bg-slate-800/90 border-slate-800/80 text-slate-300 hover:text-white hover:border-slate-700'
                      : 'bg-slate-50 hover:bg-white border-slate-200/90 text-slate-700 hover:text-slate-900 hover:border-slate-300'
                }`}
                title={`${stop.name} • ${stop.km} • ${stop.tag} (${count} leads)`}
              >
                {stop.top && (
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isSelected ? 'bg-amber-300' : 'bg-rose-400'
                  }`} />
                )}
                <span className="whitespace-nowrap">{stop.name}</span>
                <span className={`text-[10px] font-mono tabular-nums px-1.5 py-0 rounded-full ${
                  isSelected
                    ? 'bg-white/20 text-white'
                    : count > 0
                      ? isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-100 text-emerald-700'
                      : isDark ? 'text-slate-600' : 'text-slate-400'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

      </div>
    </div>
  );
}
