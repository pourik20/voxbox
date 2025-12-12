"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { getEventStats, EventStats } from "@/app/events/service";
import { Event } from "@/types/database";

export function useEventPolling(event: Event, initialStats: EventStats, intervalMs: number = 5000) {
  const [stats, setStats] = useState<EventStats>(initialStats);

  useEffect(() => {
    const supabase = createClient();

    const fetchStats = async () => {
      try {
        const newStats = await getEventStats(supabase, event);
        setStats(newStats);
      } catch (error) {
        console.error("Error polling event stats:", error);
      }
    };

    const intervalId = setInterval(fetchStats, intervalMs);

    return () => clearInterval(intervalId);
  }, [event, intervalMs]);

  return stats;
}
