import { SupabaseClient } from "@supabase/supabase-js";
import { ReportInsert } from "@/types/database";

export async function createReport(
  supabase: SupabaseClient,
  reportData: ReportInsert,
) {
  const { data, error } = await supabase
    .from("reports")
    .insert(reportData)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getReportsByBoxId(
  supabase: SupabaseClient,
  boxId: string,
) {
  const { data, error } = await supabase
    .from("reports")
    .select("*")
    .eq("box_id", boxId)
    .order("timestamp", { ascending: false });

  if (error) return null;
  return data;
}

export async function getReportStatsForBox(
  supabase: SupabaseClient,
  boxId: string,
) {
  const { data: lastReport, error: lastError } = await supabase
    .from("reports")
    .select("*")
    .eq("box_id", boxId)
    .order("timestamp", { ascending: false })
    .limit(1)
    .single();

  const { count, error: countError } = await supabase
    .from("reports")
    .select("*", { count: "exact", head: true })
    .eq("box_id", boxId);

  if (lastError && lastError.code !== "PGRST116") {
    // PGRST116 = no rows found, which is valid for new boxes
    console.error("Error fetching last report:", lastError);
  }

  return {
    lastReport: lastReport || null,
    totalReports: count || 0,
  };
}
