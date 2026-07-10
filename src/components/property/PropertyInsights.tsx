import React, { useState } from 'react';
import { BarChart3, DollarSign, Home, Percent, Sparkles } from 'lucide-react';
import type { Property } from '../../types/property';

interface PropertyInsightsProps {
  properties: Property[];
}

export const PropertyInsights: React.FC<PropertyInsightsProps> = ({ properties }) => {
  const [activeTab, setActiveTab] = useState<'types' | 'beds' | 'value'>('types');

  if (properties.length === 0) {
    return null;
  }

  // ── Calculate statistics ──────────────────────────────────────────────────
  const saleProps = properties.filter((p) => p.type === 'Sale');
  const rentProps = properties.filter((p) => p.type === 'Rent');

  const avgSalePrice = saleProps.length
    ? Math.round(saleProps.reduce((sum, p) => sum + p.price, 0) / saleProps.length)
    : 0;

  const avgRentPrice = rentProps.length
    ? Math.round(rentProps.reduce((sum, p) => sum + p.price, 0) / rentProps.length)
    : 0;

  // Beds distribution
  const bedsCount: Record<string, number> = { '1 Bed': 0, '2 Beds': 0, '3 Beds': 0, '4+ Beds': 0 };
  properties.forEach((p) => {
    if (p.beds === 1) bedsCount['1 Bed']++;
    else if (p.beds === 2) bedsCount['2 Beds']++;
    else if (p.beds === 3) bedsCount['3 Beds']++;
    else if (p.beds >= 4) bedsCount['4+ Beds']++;
  });

  // Portfolio total asset valuation vs rental income
  const totalAssetValuation = saleProps.reduce((sum, p) => sum + p.price, 0);
  const monthlyRentalRevenue = rentProps.reduce((sum, p) => sum + p.price, 0);

  // Maximum price for scaling charts
  const maxBedsCount = Math.max(...Object.values(bedsCount), 1);
  const maxPriceVal = Math.max(avgSalePrice, avgRentPrice, 1);

  return (
    <div className="card p-6 bg-gradient-to-br from-white to-slate-50/50 border border-slate-100 shadow-glass space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-600">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base flex items-center gap-1.5">
              Portfolio Insights
              <Sparkles className="w-4 h-4 text-accent-gold" />
            </h3>
            <p className="text-xs text-slate-500">Live analytics based on your active listings</p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex rounded-lg bg-slate-100 p-1 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('types')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'types'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Listing Types
          </button>
          <button
            onClick={() => setActiveTab('beds')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'beds'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Beds Distribution
          </button>
          <button
            onClick={() => setActiveTab('value')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'value'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Portfolio Value
          </button>
        </div>
      </div>

      {/* Analytics Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        {/* Left Stats Highlights (Common for all tabs) */}
        <div className="space-y-4 md:col-span-1 border-r border-slate-100 pr-6">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Asset Valuation</span>
            <div className="flex items-baseline gap-1 text-2xl font-black text-slate-800">
              <DollarSign className="w-5 h-5 text-emerald-500 self-center" />
              {totalAssetValuation.toLocaleString()}
            </div>
            <p className="text-xs text-slate-400">Total list price value for sale listings</p>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-50">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Est. Monthly Rental</span>
            <div className="flex items-baseline gap-1 text-2xl font-black text-slate-800">
              <DollarSign className="w-5 h-5 text-blue-500 self-center" />
              {monthlyRentalRevenue.toLocaleString()}
              <span className="text-xs font-semibold text-slate-400">/mo</span>
            </div>
            <p className="text-xs text-slate-400">Total monthly revenue of active rents</p>
          </div>
        </div>

        {/* Tab Chart Panels */}
        <div className="md:col-span-2 flex flex-col justify-center min-h-[160px]">
          {/* TAB 1: Listing Types breakdown */}
          {activeTab === 'types' && (
            <div className="space-y-5 animate-fade-in">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-600">
                  <span className="flex items-center gap-1.5 text-emerald-600">🏷️ For Sale ({saleProps.length} listings)</span>
                  <span>Avg. Price: ${avgSalePrice.toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-100 h-6 rounded-lg overflow-hidden relative shadow-inner">
                  <div
                    className="bg-emerald-500 h-full transition-all duration-700 flex items-center justify-end pr-2.5"
                    style={{ width: `${(avgSalePrice / maxPriceVal) * 100}%` }}
                  >
                    {avgSalePrice > 0 && <span className="text-[10px] font-bold text-white">${avgSalePrice.toLocaleString()}</span>}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-600">
                  <span className="flex items-center gap-1.5 text-blue-600">🔑 For Rent ({rentProps.length} listings)</span>
                  <span>Avg. Rent: ${avgRentPrice.toLocaleString()}/mo</span>
                </div>
                <div className="w-full bg-slate-100 h-6 rounded-lg overflow-hidden relative shadow-inner">
                  <div
                    className="bg-blue-500 h-full transition-all duration-700 flex items-center justify-end pr-2.5"
                    style={{ width: `${(avgRentPrice / maxPriceVal) * 100}%` }}
                  >
                    {avgRentPrice > 0 && <span className="text-[10px] font-bold text-white">${avgRentPrice.toLocaleString()}/mo</span>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Beds Distribution Bar Chart */}
          {activeTab === 'beds' && (
            <div className="flex items-end justify-around h-36 pt-4 px-4 animate-fade-in">
              {Object.entries(bedsCount).map(([label, val]) => {
                const percentage = (val / maxBedsCount) * 100;
                return (
                  <div key={label} className="flex flex-col items-center gap-2 group flex-1">
                    {/* Tooltip on hover */}
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-[10px] font-bold bg-slate-800 text-white rounded px-1.5 py-0.5 -mt-6">
                      {val} {val === 1 ? 'property' : 'properties'}
                    </span>
                    {/* Vertical Bar */}
                    <div className="w-12 bg-slate-100 rounded-t-lg h-24 overflow-hidden relative flex items-end shadow-inner">
                      <div
                        className="bg-gradient-to-t from-brand-500 to-emerald-400 w-full rounded-t-lg transition-all duration-700"
                        style={{ height: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500">{label}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: Total Portfolio value metrics */}
          {activeTab === 'value' && (
            <div className="grid grid-cols-2 gap-4 animate-fade-in text-center">
              <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
                <Home className="w-4 h-4 text-emerald-500 mx-auto" />
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Avg Property Size</p>
                <p className="text-lg font-black text-slate-800">
                  {properties.length
                    ? Math.round(properties.reduce((sum, p) => sum + p.area, 0) / properties.length).toLocaleString()
                    : 0}{' '}
                  <span className="text-xs font-semibold text-slate-400">sqft</span>
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
                <Percent className="w-4 h-4 text-amber-500 mx-auto" />
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Avg price / sqft</p>
                <p className="text-lg font-black text-slate-800">
                  $
                  {properties.length
                    ? Math.round(
                        properties.reduce((sum, p) => sum + (p.price / (p.area || 1)), 0) / properties.length
                      ).toLocaleString()
                    : 0}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyInsights;
