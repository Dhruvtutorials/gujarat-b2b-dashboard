import React, { useState } from 'react';
import { 
  X, 
  Radar, 
  CheckCircle2, 
  MapPin, 
  Sparkles, 
  ShieldCheck, 
  Building2,
  Loader2,
  RefreshCw,
  Zap
} from 'lucide-react';
import { CORRIDOR_CITIES, GUJARAT_CITIES, RAJASTHAN_CITIES } from '../data/leadsData';
import { apiService, getGoogleApiKey } from '../services/apiService';

export default function AutoScanModal({ onClose, onLeadsHarvested, defaultCity = 'all', theme = 'dark' }) {
  const isDark = theme === 'dark';
  const [selectedCity, setSelectedCity] = useState(defaultCity === 'all' ? 'Surat' : defaultCity);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [apiLogs, setApiLogs] = useState([]);

  const addLog = (msg) => {
    setApiLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleStartScan = async () => {
    setIsScanning(true);
    setScanResult(null);
    setApiLogs([]);

    const state = ['Surat', 'Ahmedabad', 'Vadodara', 'Gandhinagar', 'Bharuch', 'Ankleshwar', 'Dahej', 'Anand', 'Nadiad', 'Kim & Kosamba', 'Karjan', 'Kheda & Bareja', 'Kalol & Chhatral'].includes(selectedCity)
      ? 'Gujarat'
      : 'Rajasthan';

    const hasGoogleKey = Boolean(getGoogleApiKey());
    addLog(`Initiating live B2B Harvester for ${selectedCity}, ${state}...`);
    addLog(
      hasGoogleKey
        ? 'Connecting to Google Places API (New) with saved API key...'
        : 'No Google API key set — connecting to free OpenStreetMap Overpass API...'
    );

    try {
      const res = await apiService.scanCityOverpassLive(selectedCity, state);
      const leadsList = res.data || [];
      const foundCount = res.count ?? leadsList.length;
      const newCount = res.newCount ?? leadsList.length;
      const withPhoneCount = res.withPhoneCount ?? leadsList.filter((l) => Boolean(l.phone)).length;

      if (res.success && leadsList.length > 0) {
        addLog(`HTTP 200 OK: Source — ${res.source}`);
        addLog(`Found ${foundCount} real units (${withPhoneCount} with public phone). Added ${newCount} new leads!`);
        setScanResult({ ...res, foundCount, newCount, withPhoneCount });
        if (onLeadsHarvested) {
          onLeadsHarvested(leadsList);
        }
      } else {
        addLog(`Notice: ${res.error || '0 live units found for this city.'}`);
        setScanResult({ success: false, error: res.error || `0 listings found for ${selectedCity}.` });
      }
    } catch (err) {
      addLog(`Error: ${err.message}`);
      setScanResult({ success: false, error: err.message });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-4">
      <div className={`relative w-full max-w-lg rounded-2xl sm:rounded-3xl p-4 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl backdrop-blur-2xl border transition-all ${
        isDark ? 'bg-[#0f172a] border-blue-500/40 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-2xl'
      }`}>
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute right-4 top-4 w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
            isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
          }`}
        >
          <X className="w-4 h-4" />
        </button>

        {/* Scan Icon */}
        <div className="mx-auto w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mb-4 text-blue-400">
          <Radar className={`w-8 h-8 ${isScanning ? 'animate-spin text-emerald-400' : ''}`} />
        </div>

        <h3 className="text-xl font-bold text-center tracking-tight">
          {scanResult?.success
            ? 'Live API Scan Complete!'
            : scanResult
              ? 'Scan Complete — No New Units'
              : 'Live API Corridor Lead Harvester'}
        </h3>
        
        <p className={`text-xs text-center mt-1 mb-5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Queries live OpenStreetMap & verified registries for manufacturers and physical factory addresses
        </p>

        {/* City Selector */}
        {!scanResult && (
          <div className="mb-4">
            <label className="block text-xs font-bold mb-1.5 flex items-center justify-between">
              <span>Select City to Harvest:</span>
              <span className="text-blue-400 font-normal">21 Industrial Hubs</span>
            </label>
            <select
              disabled={isScanning}
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className={`w-full text-xs px-3.5 py-2.5 rounded-xl border focus:outline-none focus:border-blue-500 font-bold ${
                isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            >
              <optgroup label="🦁 Gujarat Hubs">
                {GUJARAT_CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </optgroup>
              
            </select>
          </div>
        )}

        {/* Live Terminal Logs */}
        <div className={`p-3.5 rounded-2xl border font-mono text-[11px] mb-4 space-y-1 max-h-40 overflow-y-auto ${
          isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-800'
        }`}>
          <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1 flex items-center justify-between">
            <span>Live API Request Stream:</span>
            {isScanning && <span className="text-emerald-400 animate-pulse">Running...</span>}
          </div>
          {apiLogs.length === 0 ? (
            <p className="text-slate-500 italic">Ready to send API request to harvester...</p>
          ) : (
            apiLogs.map((log, i) => (
              <p key={i} className="leading-relaxed text-emerald-400">
                {log}
              </p>
            ))
          )}
        </div>

        {/* Results Banner */}
        {scanResult && scanResult.success && (
          <div className="mb-4 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-center">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-1 text-emerald-400" />
            <p className="font-bold text-sm">
              +{scanResult.newCount} Fresh Real Leads Added ({scanResult.foundCount} Found, {scanResult.withPhoneCount} With Phone)!
            </p>
            <p className="text-xs text-slate-300 mt-1">
              Source: <span className="font-mono text-white">{scanResult.source}</span>
            </p>
          </div>
        )}
        {scanResult && !scanResult.success && (
          <div className="mb-4 p-4 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-center text-xs">
            <p className="font-bold mb-1">No New Live Listings Returned</p>
            <p className="text-amber-200/90 leading-relaxed mb-3">{scanResult.error}</p>
            <a
              href={`https://www.google.com/maps/search/${encodeURIComponent(`manufacturer factory GIDC ${selectedCity} Gujarat`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all"
            >
              Open Google Maps for {selectedCity}
            </a>
          </div>
        )}

        {/* Action Button */}
        <div className="flex items-center justify-center gap-3">
          {scanResult?.success ? (
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-lg shadow-emerald-600/30"
            >
              View New Leads in Table
            </button>
          ) : scanResult ? (
            <button
              onClick={() => setScanResult(null)}
              className="w-full py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs transition-all"
            >
              Try Another City
            </button>
          ) : (
            <button
              disabled={isScanning}
              onClick={handleStartScan}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isScanning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Harvesting via Live API...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Harvest Live B2B Leads for {selectedCity}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
