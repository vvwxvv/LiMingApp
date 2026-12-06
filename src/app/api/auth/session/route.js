import { NextResponse } from "next/server";
import { isSessionValid } from "@/lib/patternSession";

export async function GET(request) {
  return NextResponse.json(
    { authenticated: isSessionValid(request) },
    { headers: { "Cache-Control": "no-store" } }
  );
}
