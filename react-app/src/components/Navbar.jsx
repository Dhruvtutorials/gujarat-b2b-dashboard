import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  Search,
  Radar,
  Download,
  Lock,
  Clock,
  Sun,
  Moon,
  Table as TableIcon,
  Plus,
  Activity,
  Filter,
  PanelLeftClose,
  PanelLeftOpen,
  MoreVertical,
  X,
  Zap,
  Upload,
  Calculator,
  PhoneCall,
  ChevronDown,
  Sparkles,
  Briefcase
} from 'lucide-react';

export default function Navbar({
  searchQuery,
  setSearchQuery,
  totalLeads,
  todayCount,
  onOpenAutoScan,
  onOpenAddLead,
  onOpenApiStatus,
  onOpenGoogleSetup,
  onOpenBulkHarvester,
  onExportCsv,
  onLock,
  activeBatch,
  setActiveBatch,
  isSidebarOpen,
  setIsSidebarOpen,
  theme,
  setTheme,
  onScrollToTable,
  onOpenPackages,
  onOpenImport,
  onOpenRoi,
  onOpenObjections
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const toolsRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target)) {
        setIsToolsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isDark = theme === 'dark';

  const toolBtnClass = `w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left ${
    isDark
      ? 'text-slate-200 hover:bg-slate-800/90 hover:text-white'
      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
  }`;

  return (
    <header className={`sticky top-0 z-40 px-3 sm:px-5 lg:px-6 py-2.5 transition-colors w-full border-b backdrop-blur-2xl ${
      isDark
        ? 'bg-[#060912]/85 border-slate-800/75 text-slate-100'
        : 'bg-white/90 border-slate-200/90 text-slate-800 shadow-[0_1px_12px_rgba(15,23,42,0.04)]'
    }`}>
      {/* Main Single-Row Executive Navbar */}
      <div className="w-full flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Filter Toggle + Brand */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all shrink-0 text-xs font-medium ${
              isSidebarOpen
                ? 'bg-blue-600 text-white border-blue-500 shadow-sm shadow-blue-600/25'
                : isDark
                  ? 'bg-slate-900/70 border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-900'
            }`}
            title={isSidebarOpen ? 'Close Filters' : 'Open Filters'}
          >
            <Filter className="w-3.5 h-3.5 sm:hidden" />
            <span className="hidden sm:inline">
              {isSidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
            </span>
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-600/20 shrink-0">
              <Compass className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            </div>
            <div className="leading-tight truncate">
              <div className="flex items-center gap-2">
                <h1 className={`text-xs sm:text-sm font-extrabold tracking-tight truncate ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}>
                  Gujarat B2B Corridor
                </h1>
                <span className={`hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-mono font-semibold tabular-nums border ${
                  isDark
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                  {totalLeads}
                </span>
              </div>
              <p className={`text-[10px] leading-none mt-0.5 hidden sm:block ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}>
                Vapi to Morbi Industrial CRM • 550 KM Belt
              </p>
            </div>
          </div>
        </div>

        {/* Center: Clean Spotlight Search */}
        <div className="relative flex-1 max-w-md hidden md:block">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company, city, GIDC, owner or phone..."
            className={`w-full pl-9 pr-8 py-1.5 rounded-xl text-xs transition-all border focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
              isDark
                ? 'bg-slate-900/75 border-slate-800 text-slate-100 placeholder-slate-500 focus:border-blue-500/70'
                : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white'
            }`}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Right: Focused Executive Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Primary CTA: Real Leads */}
          <button
            onClick={onOpenGoogleSetup}
            className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all bg-blue-600 hover:bg-blue-500 text-white shadow-sm shadow-blue-600/25 shrink-0"
            title="Fetch Real Business Leads (Google Places / Free Live Scan)"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-200" />
            <span>Real Leads</span>
          </button>

          {/* Secondary: Google Sheets Sync / CSV Import */}
          {onOpenImport && (
            <button
              onClick={onOpenImport}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all shrink-0 ${
                isDark
                  ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
              }`}
              title="Live Google Sheets Sync / CSV Import"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Sync / Import</span>
            </button>
          )}

          {/* Secondary: Add Lead */}
          <button
            onClick={onOpenAddLead}
            className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all shrink-0 ${
              isDark
                ? 'bg-slate-900/75 hover:bg-slate-800 text-slate-200 border-slate-700/80'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
            }`}
            title="Add New Verified Lead"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Lead</span>
          </button>

          {/* Grouped Tools Dropdown (Desktop) */}
          <div className="relative hidden md:block" ref={toolsRef}>
            <button
              onClick={() => setIsToolsOpen(!isToolsOpen)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                isToolsOpen
                  ? isDark
                    ? 'bg-slate-800 border-slate-600 text-white'
                    : 'bg-slate-200 border-slate-300 text-slate-900'
                  : isDark
                    ? 'bg-slate-900/75 hover:bg-slate-800 border-slate-800 text-slate-300'
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
              }`}
            >
              <span>Tools</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isToolsOpen ? 'rotate-180' : ''}`} />
            </button>

            {isToolsOpen && (
              <div className={`absolute right-0 mt-2 w-60 rounded-2xl border p-1.5 shadow-2xl z-50 ${
                isDark
                  ? 'bg-[#0d1424] border-slate-700/80 shadow-black/60'
                  : 'bg-white border-slate-200 shadow-xl'
              }`}>
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Lead Sourcing
                </div>
                <button onClick={() => { onOpenBulkHarvester(); setIsToolsOpen(false); }} className={toolBtnClass}>
                  <Zap className="w-3.5 h-3.5 text-indigo-400" />
                  <span>10-Hub Bulk Harvester</span>
                </button>
                <button onClick={() => { onOpenAutoScan(); setIsToolsOpen(false); }} className={toolBtnClass}>
                  <Radar className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Live City Scanner</span>
                </button>
                <button
                  onClick={() => { setActiveBatch(activeBatch === 'today' ? 'all' : 'today'); setIsToolsOpen(false); }}
                  className={toolBtnClass}
                >
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span className="flex-1">08:30 AM Fresh Batch</span>
                  <span className="text-[10px] font-mono text-amber-400">+{todayCount}</span>
                </button>

                <div className={`my-1.5 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'}`} />
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Sales & Closing Suite
                </div>
                {onOpenPackages && (
                  <button onClick={() => { onOpenPackages(); setIsToolsOpen(false); }} className={toolBtnClass}>
                    <Briefcase className="w-3.5 h-3.5 text-purple-400" />
                    <span>360° Marketing Packages</span>
                  </button>
                )}
                {onOpenRoi && (
                  <button onClick={() => { onOpenRoi(); setIsToolsOpen(false); }} className={toolBtnClass}>
                    <Calculator className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Client ROI Calculator</span>
                  </button>
                )}
                {onOpenObjections && (
                  <button onClick={() => { onOpenObjections(); setIsToolsOpen(false); }} className={toolBtnClass}>
                    <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
                    <span>Calling Scripts (Guj / Hin)</span>
                  </button>
                )}

                <div className={`my-1.5 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'}`} />
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Workspace & Backup
                </div>
                <button onClick={() => { onScrollToTable(); setIsToolsOpen(false); }} className={toolBtnClass}>
                  <TableIcon className="w-3.5 h-3.5 text-blue-400" />
                  <span>Jump to Leads Table</span>
                </button>
                <button onClick={() => { onExportCsv(); setIsToolsOpen(false); }} className={toolBtnClass}>
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Export CSV Backup</span>
                </button>
                <button onClick={() => { onOpenApiStatus(); setIsToolsOpen(false); }} className={toolBtnClass}>
                  <Activity className="w-3.5 h-3.5 text-sky-400" />
                  <span>API & Storage Status</span>
                </button>
              </div>
            )}
          </div>

          {/* Theme Toggle (Compact Icon Button) */}
          <button
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            className={`p-1.5 sm:p-2 rounded-xl border transition-all shrink-0 ${
              isDark
                ? 'bg-slate-900/75 hover:bg-slate-800 text-amber-300 border-slate-800'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
            }`}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`md:hidden p-1.5 rounded-xl border transition-all shrink-0 ${
              isMobileMenuOpen
                ? 'bg-blue-600 text-white border-blue-500'
                : isDark
                  ? 'bg-slate-900/75 border-slate-800 text-slate-300'
                  : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}
            title="All Tools"
          >
            {isMobileMenuOpen ? <X className="w-4 h-4" /> : <MoreVertical className="w-4 h-4" />}
          </button>

          {/* Lock Portal */}
          <button
            onClick={onLock}
            className={`p-1.5 sm:p-2 rounded-xl border transition-all shrink-0 ${
              isDark
                ? 'bg-slate-900/75 hover:bg-rose-500/15 text-slate-400 hover:text-rose-400 border-slate-800 hover:border-rose-500/30'
                : 'bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border-slate-200'
            }`}
            title="Lock Portal (Passcode: 2002)"
            aria-label="Lock dashboard"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="mt-2 md:hidden">
        <div className="relative w-full">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company, GIDC, owner, phone..."
            className={`w-full pl-8 pr-8 py-1.5 rounded-xl text-xs transition-all border focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
              isDark
                ? 'bg-slate-900/80 border-slate-800 text-slate-100 placeholder-slate-500'
                : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
            }`}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Expanded Drawer */}
      {isMobileMenuOpen && (
        <div className={`mt-2.5 p-2.5 rounded-2xl border md:hidden grid grid-cols-2 gap-1.5 shadow-2xl ${
          isDark ? 'bg-[#0d1424] border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
        }`}>
          {onOpenImport && (
            <button
              onClick={() => { onOpenImport(); setIsMobileMenuOpen(false); }}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-semibold justify-center col-span-2"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Google Sheets Sync / CSV Import</span>
            </button>
          )}
          <button
            onClick={() => { onOpenAddLead(); setIsMobileMenuOpen(false); }}
            className="flex items-center gap-2 p-2 rounded-xl bg-blue-600 text-white text-xs font-semibold justify-center"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Lead</span>
          </button>
          <button
            onClick={() => { onOpenBulkHarvester(); setIsMobileMenuOpen(false); }}
            className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-semibold justify-center ${
              isDark ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            <span>10-Hub Harvest</span>
          </button>
          {onOpenPackages && (
            <button
              onClick={() => { onOpenPackages(); setIsMobileMenuOpen(false); }}
              className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-semibold justify-center ${
                isDark ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 text-purple-400" />
              <span>Packages</span>
            </button>
          )}
          {onOpenRoi && (
            <button
              onClick={() => { onOpenRoi(); setIsMobileMenuOpen(false); }}
              className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-semibold justify-center ${
                isDark ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <Calculator className="w-3.5 h-3.5 text-emerald-400" />
              <span>ROI Calc</span>
            </button>
          )}
          {onOpenObjections && (
            <button
              onClick={() => { onOpenObjections(); setIsMobileMenuOpen(false); }}
              className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-semibold justify-center ${
                isDark ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
              <span>Scripts</span>
            </button>
          )}
          <button
            onClick={() => { onOpenAutoScan(); setIsMobileMenuOpen(false); }}
            className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-semibold justify-center ${
              isDark ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            <Radar className="w-3.5 h-3.5 text-cyan-400" />
            <span>City Scanner</span>
          </button>
          <button
            onClick={() => { onExportCsv(); setIsMobileMenuOpen(false); }}
            className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-semibold justify-center ${
              isDark ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => { onOpenApiStatus(); setIsMobileMenuOpen(false); }}
            className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-semibold justify-center ${
              isDark ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-sky-400" />
            <span>API Status</span>
          </button>
        </div>
      )}
    </header>
  );
}
