import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { ArrowLeft, CalendarDays, Box, Users } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { EventCharts } from "@/components/event-charts";
import { getEventStats } from "@/app/events/service";

export default async function EventDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch event details
  const { data: event, error } = await supabase.from("events").select("*").eq("id", id).single();

  if (error || !event) {
    redirect("/events");
  }

  // Fetch box details
  const { data: box } = await supabase
    .from("boxes")
    .select("title")
    .eq("id", event.box_id)
    .single();

  const stats = await getEventStats(supabase, event);

  // Prepare chart data
  const chartData = [
    {
      name: event.label_a || "A",
      value: stats.a,
      fill: "hsl(var(--chart-1))",
    },
    {
      name: event.label_b || "B",
      value: stats.b,
      fill: "hsl(var(--chart-2))",
    },
    {
      name: event.label_c || "C",
      value: stats.c,
      fill: "hsl(var(--chart-3))",
    },
    {
      name: event.label_d || "D",
      value: stats.d,
      fill: "hsl(var(--chart-4))",
    },
  ].filter(
    (item) =>
      item.value > 0 ||
      (item.name !== "A" && item.name !== "B" && item.name !== "C" && item.name !== "D")
  );

  const finalChartData = [
    {
      name: event.label_a || "Tlačítko A",
      value: stats.a,
      fill: "#3b82f6", // blue-500
      id: "a",
    },
    {
      name: event.label_b || "Tlačítko B",
      value: stats.b,
      fill: "#ef4444", // red-500
      id: "b",
    },
    {
      name: event.label_c || "Tlačítko C",
      value: stats.c,
      fill: "#22c55e", // green-500
      id: "c",
    },
    {
      name: event.label_d || "Tlačítko D",
      value: stats.d,
      fill: "#eab308", // yellow-500
      id: "d",
    },
  ].filter(
    (item) =>
      // Show only if it has a custom label
      !!event[`label_${item.id}` as keyof typeof event]
  );

  const isActive =
    event.date_start && event.date_end
      ? new Date() >= new Date(event.date_start) && new Date() <= new Date(event.date_end)
      : false;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <Link
          href="/events"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Zpět na přehled eventů
        </Link>

        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold">{event.title}</h1>
              <Badge
                variant={isActive ? "default" : "secondary"}
                className={isActive ? "bg-green-600 hover:bg-green-700" : ""}
              >
                {isActive ? "Aktivní" : "Neaktivní"}
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
              <div className="flex items-center gap-2">
                <Box className="h-4 w-4" />
                <span>{box?.title || (event.box_id ? `Box #${event.box_id}` : "Neznámý box")}</span>
              </div>
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                <span>
                  {event.date_start && new Date(event.date_start).toLocaleDateString("cs-CZ")} -{" "}
                  {event.date_end && new Date(event.date_end).toLocaleDateString("cs-CZ")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Total Votes Card - Takes up 1 column on large screens */}
        <div className="bg-card rounded-xl border shadow-sm p-6 flex flex-col items-center justify-center lg:col-span-1 h-full min-h-[200px]">
          <div className="p-3 bg-primary/10 rounded-full mb-4">
            <Users className="h-8 w-8 text-primary" />
          </div>
          <div className="text-sm font-medium text-muted-foreground mb-1">Celkem hlasů</div>
          <div className="text-5xl font-bold">{stats.total}</div>
        </div>

        {/* Vote Counts Grid - Takes up 2 columns on large screens, displayed as 2x2 grid */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {finalChartData.map((item) => (
            <div
              key={item.id}
              className="bg-card rounded-xl border shadow-sm p-4 flex items-center justify-between"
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
              <div className="text-2xl font-bold ml-4">{item.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="w-full">
        <EventCharts data={finalChartData} />
      </div>
    </div>
  );
}
