import React from "react";

interface StatItem {
  label: string;
  val: string | number;
  icon: any;
  color: string;
  bg: string;
}

interface TimetableStatsProps {
  roleStats: StatItem[];
}

export const TimetableStats: React.FC<TimetableStatsProps> = ({ roleStats }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
      {roleStats.map((stat, idx) => {
        const IconComp = stat.icon;
        return (
          <div
            key={idx}
            className="bg-card/85 border border-border/70 px-3 py-2.5 rounded-xl flex items-center gap-2.5 shadow-xs hover:border-primary/35 transition-all min-w-0"
          >
            <div className={`p-2 rounded-lg ${stat.bg} ${stat.color} shrink-0`}>
              <IconComp className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <div className="text-sm sm:text-base font-extrabold text-foreground leading-tight truncate">
                {stat.val}
              </div>
              <div className="text-[10px] sm:text-[11px] font-medium text-muted-foreground leading-tight mt-0.5 truncate">
                {stat.label}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
