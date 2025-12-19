import { SupabaseClient } from "@supabase/supabase-js";

export async function getBoxById(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase.from("boxes").select("*").eq("id", id).single();

  if (error) return null;
  return data;
}

export async function getBoxTitleById(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase.from("boxes").select("title").eq("id", id).single();

  if (error) return null;
  return data;
}
