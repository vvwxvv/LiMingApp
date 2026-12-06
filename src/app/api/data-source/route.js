import { NextResponse } from "next/server";
import { DATA_SOURCE } from "@/app/api/_lib/dataSource.mjs";
import { DATA_ROOT } from "@/app/api/_lib/local/store";

/**
 * Read-only data-source introspection for the write-test guard.
 *
 * Only answers in local mode, and only ever reports the resolved data directory
 * (never a URI or credential). This is dev/test tooling: in production it stays
 * 404 unless the operator explicitly opts in with EXPOSE_DATA_SOURCE=1.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.NODE_ENV === "production" && process.env.EXPOSE_DATA_SOURCE !== "1") {
    return new NextResponse("not available", { status: 404 });
  }
  if (DATA_SOURCE !== "local") {
    return new NextResponse("not available", { status: 404 });
  }
  return NextResponse.json({
    dataSource: "local",
    localDir: DATA_ROOT,
  });
}
