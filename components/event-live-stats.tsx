"use client";

import { useMemo } from "react";
import { Users } from "lucide-react";
import { EventCharts } from "@/components/event-charts";
import { EventStats } from "@/utils/services/event-service";
import { Event } from "@/types/database";
import { useEventLiveStats } from "@/hooks/use-event-live-stats";

interface EventLiveStatsProps {
  initialStats: EventStats;
  event: Event;
}

export function EventLiveStats({ initialStats, event }: EventLiveStatsProps) {
  const stats = useEventLiveStats(event, initialStats);

  const getPercentage = (value: number) => {
    const total = stats.total || 0;
    return total > 0 ? ((value / total) * 100).toFixed(1) : "0.0";
  };

  const chartData = useMemo(() => {
    return [
      {
        name: event.label_a || "Tlačítko A",
        value: stats.a,
        fill: "#3b82f6",
        id: "a",
        percentage: getPercentage(stats.a),
      },
      {
        name: event.label_b || "Tlačítko B",
        value: stats.b,
        fill: "#ef4444",
        id: "b",
        percentage: getPercentage(stats.b),
      },
      {
        name: event.label_c || "Tlačítko C",
        value: stats.c,
        fill: "#22c55e",
        id: "c",
        percentage: getPercentage(stats.c),
      },
      {
        name: event.label_d || "Tlačítko D",
        value: stats.d,
        fill: "#eab308",
        id: "d",
        percentage: getPercentage(stats.d),
      },
    ].filter((item) => !!event[`label_${item.id}` as keyof typeof event]);
  }, [event, stats]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-card rounded-xl border shadow-sm p-6 flex flex-col items-center justify-center lg:col-span-1 h-full min-h-[200px]">
          <div className="p-3 bg-primary/10 rounded-full mb-4">
            <Users className="h-8 w-8 text-primary" />
          </div>
          <div className="text-sm font-medium text-muted-foreground mb-1">Celkem hlasů</div>
          <div className="text-5xl font-bold animate-in fade-in duration-300 key={stats.total}">
            {stats.total}
          </div>
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {chartData.map((item) => (
            <div
              key={item.id}
              className="bg-card rounded-xl border shadow-sm p-4 flex items-center justify-between transition-all"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div
                  className="w-2 h-10 rounded-full shrink-0"
                  style={{ backgroundColor: item.fill }}
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate" title={item.name}>
                    {item.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Tlačítko {item.id.toUpperCase()}
                  </div>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <div className="text-2xl font-bold ml-4">{item.value}</div>
                <div className="text-sm text-muted-foreground font-medium">{item.percentage}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="w-full">
        <EventCharts data={chartData} />
      </div>
    </div>
  );
}
