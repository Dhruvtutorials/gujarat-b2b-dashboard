import React from 'react';
import { 
  Users, 
  IndianRupee, 
  Globe2, 
  PhoneCall,
  Flame, 
  CheckCircle2, 
  Sparkles
} from 'lucide-react';

export default function KpiMetrics({ leads, todayCount, theme = 'dark' }) {
  const isDark = theme === 'dark';

  const totalLeads = leads.length;
  const totalWebDev = leads.reduce((acc, l) => acc + (l.webCost || 0), 0);
  const totalMrr = leads.reduce((acc, l) => acc + (l.mrr || 0), 0);
  const noWebCount = leads.filter(l => !l.websiteUrl && ((l.website || '').toLowerCase().includes('no') || (l.website || '').toLowerCase().includes('zero'))).length;
  const noWebPercentage = totalLeads > 0 ? Math.round((noWebCount / totalLeads) * 100) : 0;
  const hotLeads = leads.filter(l => (l.priority || '').toLowerCase().includes('hot')).length;
  const callableCount = leads.filter(l => Boolean(l.phone && String(l.phone).trim())).length;
  const callablePct = totalLeads > 0 ? Math.round((callableCount / totalLeads) * 100) : 0;
  const uniqueHubs = new Set(leads.map(l => l.city)).size;

  const cards = [
    {
      label: 'Total Prospects',
      value: totalLeads,
      badge: todayCount > 0 ? `+${todayCount} today` : null,
      badgeTone: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
      subLeft: `${uniqueHubs} active hubs`,
      subRight: `${hotLeads} Hot`,
      subRightIcon: Flame,
      subRightTone: 'text-rose-400',
      accent: 'from-blue-500/70 via-indigo-500/40 to-transparent',
      icon: Users,
      iconTone: isDark ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' : 'bg-blue-50 border-blue-200 text-blue-600',
      hoverBorder: 'hover:border-blue-500/40',
      valueTone: isDark ? 'text-white' : 'text-slate-900',
      barPct: 100,
      barTone: 'bg-blue-500',
    },
    {
      label: 'Real Callable Phones',
      value: callableCount,
      badge: `${callablePct}%`,
      badgeTone: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      subLeft: 'Verified dial-ready',
      subRight: `${totalLeads - callableCount} lookup`,
      subRightIcon: CheckCircle2,
      subRightTone: 'text-emerald-400',
      accent: 'from-emerald-500/70 via-teal-500/40 to-transparent',
      icon: PhoneCall,
      iconTone: isDark ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-600',
      hoverBorder: 'hover:border-emerald-500/40',
      valueTone: isDark ? 'text-emerald-400' : 'text-emerald-600',
      barPct: callablePct,
      barTone: 'bg-emerald-500',
    },
    {
      label: 'Pipeline Value',
      value: `₹${(totalWebDev / 100000).toFixed(1)}L`,
      badge: `+₹${(totalMrr / 100000).toFixed(1)}L/mo`,
      badgeTone: 'text-indigo-300 bg-indigo-500/10 border-indigo-500/20',
      subLeft: 'One-time + AMC',
      subRight: 'FY 2026-27',
      subRightIcon: Sparkles,
      subRightTone: 'text-indigo-400',
      accent: 'from-indigo-500/70 via-purple-500/40 to-transparent',
      icon: IndianRupee,
      iconTone: isDark ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' : 'bg-indigo-50 border-indigo-200 text-indigo-600',
      hoverBorder: 'hover:border-indigo-500/40',
      valueTone: isDark ? 'text-white' : 'text-slate-900',
      barPct: Math.min(100, totalLeads > 0 ? 78 : 0),
      barTone: 'bg-indigo-500',
    },
    {
      label: 'Zero-Website Leads',
      value: `${noWebPercentage}%`,
      badge: `${noWebCount} accts`,
      badgeTone: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
      subLeft: 'High-ticket pitch',
      subRight: 'Prime Target',
      subRightIcon: Globe2,
      subRightTone: 'text-cyan-400',
      accent: 'from-cyan-500/70 via-sky-500/40 to-transparent',
      icon: Globe2,
      iconTone: isDark ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400' : 'bg-cyan-50 border-cyan-200 text-cyan-600',
      hoverBorder: 'hover:border-cyan-500/40',
      valueTone: isDark ? 'text-cyan-400' : 'text-cyan-600',
      barPct: noWebPercentage,
      barTone: 'bg-cyan-500',
    },
  ];

  return (
    <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 mb-3.5 sm:mb-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const SubIcon = card.subRightIcon;
        return (
          <div
            key={card.label}
            className={`relative overflow-hidden rounded-2xl p-3.5 sm:p-4 transition-all duration-200 border ${card.hoverBorder} ${
              isDark
                ? 'bg-[#0b1120]/90 border-slate-800/80 shadow-[0_8px_30px_rgba(0,0,0,0.28)]'
                : 'bg-white border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.04)]'
            }`}
          >
            {/* Subtle top hairline accent */}
            <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${card.accent}`} />

            <div className="flex items-center justify-between gap-2">
              <span className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider truncate ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}>
                {card.label}
              </span>
              <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl border flex items-center justify-center shrink-0 ${card.iconTone}`}>
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>

            <div className="mt-2 sm:mt-2.5 flex items-baseline gap-2 flex-wrap">
              <span className={`text-xl sm:text-2xl lg:text-[28px] font-black tracking-tight tabular-nums leading-none ${card.valueTone}`}>
                {card.value}
              </span>
              {card.badge && (
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md border ${card.badgeTone}`}>
                  {card.badge}
                </span>
              )}
            </div>

            {/* Ultra-thin micro progress bar */}
            <div className={`mt-3 h-1 w-full rounded-full overflow-hidden ${isDark ? 'bg-slate-800/80' : 'bg-slate-100'}`}>
              <div
                className={`h-full rounded-full transition-all duration-500 ${card.barTone}`}
                style={{ width: `${Math.max(4, card.barPct)}%` }}
              />
            </div>

            <div className={`mt-2 flex items-center justify-between text-[10px] sm:text-[11px] ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}>
              <span className="truncate">{card.subLeft}</span>
              <span className={`font-semibold flex items-center gap-1 shrink-0 ${card.subRightTone}`}>
                <SubIcon className="w-3 h-3" />
                <span>{card.subRight}</span>
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
