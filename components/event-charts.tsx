"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Button } from "@/components/ui/button";
import { BarChart3, PieChart as PieChartIcon } from "lucide-react";

interface ChartData {
  name: string;
  value: number;
  fill: string;
  percentage?: string;
  [key: string]: any;
}

interface EventChartsProps {
  data: ChartData[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-popover border border-border rounded-lg shadow-md p-3">
        <p className="font-medium text-popover-foreground mb-1">{label}</p>
        <p className="text-sm text-muted-foreground">
          Počet hlasů: <span className="font-bold text-foreground">{payload[0].value}</span>
          <span className="text-xs ml-2">({payload[0].payload.percentage}%)</span>
        </p>
      </div>
    );
  }
  return null;
};

export function EventCharts({ data }: EventChartsProps) {
  const [chartType, setChartType] = useState<"bar" | "pie">("bar");

  return (
    <div className="bg-card rounded-xl border shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold">Graf odpovědí</h3>
        <div className="flex items-center gap-2 bg-muted rounded-lg">
          <Button
            variant={chartType === "bar" ? "default" : "ghost"}
            size="sm"
            onClick={() => setChartType("bar")}
            className="h-8 w-8 p-0 cursor-pointer"
          >
            <BarChart3 className="h-4 w-4" />
          </Button>
          <Button
            variant={chartType === "pie" ? "default" : "ghost"}
            size="sm"
            onClick={() => setChartType("pie")}
            className="h-8 w-8 p-0 cursor-pointer"
          >
            <PieChartIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="h-[450px] w-full">
        {chartType === "bar" ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip cursor={{ fill: "transparent" }} content={<CustomTooltip />} />
              <Bar
                dataKey="value"
                radius={[4, 4, 0, 0]}
                activeBar={({ ...props }: any) => {
                  const {
                    stackedBarStart,
                    tooltipPosition,
                    parentViewBox,
                    isActive,
                    dataKey,
                    // Active bar specific props that shouldn't be passed to DOM
                    background,
                    ...rest
                  } = props;
                  return <rect {...rest} fill={props.payload.fill} fillOpacity={0.9} />;
                }}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
