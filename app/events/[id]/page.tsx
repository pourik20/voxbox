import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { ArrowLeft, Box, CalendarDays, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

import { getEventStats } from "@/app/events/service";
import { EventLiveStats } from "@/components/event-live-stats";
import { getUserOrRedirect } from "@/utils/auth-service";
import { ExportCsvButton } from "@/components/export-csv-button";
import { ShareEventButton } from "@/components/share-event-button";

export default async function EventDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await getUserOrRedirect();
  const supabase = await createClient();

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
            <div className="flex flex-col gap-2 text-muted-foreground mt-4">
              <div className="flex items-center gap-2">
                <Box className="h-4 w-4" />
                <span>{box?.title || (event.box_id ? `Box #${event.box_id}` : "Neznámý box")}</span>
              </div>

              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                <span className="flex items-center gap-2">
                  {event.date_start &&
                    new Date(event.date_start).toLocaleString("cs-CZ", {
                      day: "numeric",
                      month: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  {event.date_end &&
                    new Date(event.date_end).toLocaleString("cs-CZ", {
                      day: "numeric",
                      month: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ShareEventButton
              publicUrl={`${
                process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
              }/share/${id}`}
            />
            <ExportCsvButton eventId={id} />
          </div>
        </div>
      </div>

      <EventLiveStats initialStats={stats} event={event} />
    </div>
  );
}
