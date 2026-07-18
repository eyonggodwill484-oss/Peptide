import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { error } = await supabase
    .from("__health_probe__")
    .select("*")
    .limit(1);

  // A "table not found" error means the connection + auth to Supabase succeeded.
  const connected = !!error && error.code === "PGRST205";

  return NextResponse.json({
    status: "ok",
    supabaseConnected: connected,
    detail: error?.message ?? null,
  });
}
