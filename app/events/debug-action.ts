import { createClient } from "@/utils/supabase/server";

export async function checkEventDates() {
  const supabase = await createClient();
  const { data: events } = await supabase
    .from("events")
    .select("id, title, date_start, date_end")
    .limit(1);
  console.log("DEBUG EVENT DATES:", JSON.stringify(events, null, 2));
}
