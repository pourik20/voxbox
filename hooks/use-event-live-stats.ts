"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { getEventStats, EventStats } from "@/app/events/service";
import { Event } from "@/types/database";

export function useEventLiveStats(event: Event, initialStats: EventStats) {
  const [stats, setStats] = useState<EventStats>(initialStats);

  useEffect(() => {
    const supabase = createClient();

    const fetchStats = async () => {
      console.log("Fetching new stats...");
      try {
        const newStats = await getEventStats(supabase, event);
        setStats(newStats);
      } catch (error) {
        console.error("Error fetching event stats:", error);
      }
    };

    const channel = supabase
      .channel(`box-stats-${event.box_id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "reports",
          filter: `box_id=eq.${event.box_id}`,
        },
        () => {
          fetchStats();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [event]);

  return stats;
}
