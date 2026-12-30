import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { validateWorkload } from "@/lib/analysis";
export const dynamic = "force-dynamic";
export async function GET() {
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then run supabase/schema.sql.", scenarios: [] }, { status: 503 });
  const { data, error } = await supabase.from("scenarios").select("id,name,workload,created_at").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ scenarios: data || [] });
}
export async function POST(request: Request) {
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured. Add environment variables and run supabase/schema.sql." }, { status: 503 });
  try {
    const checked = validateWorkload(await request.json());
    if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 });
    const { data, error } = await supabase.from("scenarios").insert({ name: checked.workload.name, workload: checked.workload }).select("id,name,workload,created_at").single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ scenario: data }, { status: 201 });
  } catch { return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 }); }
}
