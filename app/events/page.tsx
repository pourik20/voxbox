import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { CalendarDays } from "lucide-react";
import type { Event as EventType } from "@/types/database";
import { EventCard } from "@/components/event-card";
import { CreateEventDialog } from "@/components/create-event-dialog";
import { getEventsWithDetails } from "@/app/events/service";

export default async function Events() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { events: eventsWithDetails, boxes } = await getEventsWithDetails(supabase, user.id);
  const events = eventsWithDetails; // For compatibility with existing check

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Eventy</h1>
          <p className="text-muted-foreground">
            Přehled vašich eventů a kampaní pro sběr zpětné vazby
          </p>
        </div>
        <CreateEventDialog boxes={boxes || []} />
      </div>

      {!events || events.length === 0 ? (
        <div className="text-center py-12">
          <CalendarDays className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Zatím nemáte žádné eventy</h3>
          <p className="text-muted-foreground">
            Vytvořte nový event pro sběr zpětné vazby od účastníků
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-7xl">
          {eventsWithDetails.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              userEmail={user.email || undefined}
              userAvatar={user.user_metadata?.avatar_url || undefined}
              userName={user.user_metadata?.user_name || undefined}
              boxes={boxes || []}
            />
          ))}
        </div>
      )}
    </div>
  );
}
