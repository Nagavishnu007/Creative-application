import React from 'react';
import type { LucideIcon } from 'lucide-react';
import type { CSSProperties } from 'react';

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  customStyle?: CSSProperties;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  label,
  value,
  icon: Icon,
  color,
  customStyle,
}) => {
  return (
    <div className="card p-4 flex items-center gap-4 hover:-translate-y-0.5 transition-all duration-200">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}
        style={customStyle}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-slate-500 font-medium">{label}</p>
        <p className="text-xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
};

export default StatsCard;
