import { NextRequest, NextResponse } from "next/server";
import { getAllEntries, getLatestEntry, insertEntry } from "@/lib/db";

export async function GET() {
  const entries = await getAllEntries();
  const latest = await getLatestEntry();
  return NextResponse.json({ entries, latest });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { monk_score, sushi_score, pathiri_score, note } = body;

  if (
    typeof monk_score !== "number" ||
    typeof sushi_score !== "number" ||
    typeof pathiri_score !== "number" ||
    monk_score < 0 ||
    sushi_score < 0 ||
    pathiri_score < 0
  ) {
    return NextResponse.json({ error: "Invalid scores" }, { status: 400 });
  }

  const latest = await getLatestEntry();
  if (latest) {
    if (monk_score < latest.monk_score || sushi_score < latest.sushi_score || pathiri_score < latest.pathiri_score) {
      return NextResponse.json(
        { error: "Scores cannot decrease", latest },
        { status: 400 }
      );
    }
  }

  const entry = await insertEntry(monk_score, sushi_score, pathiri_score, note);
  return NextResponse.json({ entry }, { status: 201 });
}
