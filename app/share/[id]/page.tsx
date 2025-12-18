import { createAdminClient } from "@/utils/supabase/admin";
import { notFound } from "next/navigation";
import { Box, CalendarDays, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getEventStats } from "@/app/events/service";
import { EventLiveStats } from "@/components/event-live-stats";
import { ExportCsvButton } from "@/components/export-csv-button";

export default async function PublicEventDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createAdminClient();

  // Fetch event details using Admin client (bypassing RLS)
  const { data: event, error } = await supabase.from("events").select("*").eq("id", id).single();

  if (error || !event) {
    notFound();
  }

  // Fetch box details
  const { data: box } = await supabase
    .from("boxes")
    .select("title")
    .eq("id", event.box_id)
    .single();

  const stats = await getEventStats(supabase, event);

  const isActive =
    event.date_start && event.date_end
      ? new Date() >= new Date(event.date_start) && new Date() <= new Date(event.date_end)
      : false;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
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
            <ExportCsvButton eventId={id} />
          </div>
        </div>
      </div>

      <EventLiveStats initialStats={stats} event={event} />
    </div>
  );
}
