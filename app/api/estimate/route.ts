import { NextResponse } from "next/server";
import { getAnalysis, validateWorkload } from "@/lib/analysis";
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const checked = validateWorkload(body);
    if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 });
    return NextResponse.json({ workload: checked.workload, analysis: getAnalysis(checked.workload) });
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }
}
