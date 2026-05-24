import { NextRequest, NextResponse } from "next/server";
import { updateEntry, deleteEntry } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, ctx: Ctx) {
  const { id: rawId } = await ctx.params;
  const id = parseInt(rawId);
  if (isNaN(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const body = await request.json();
  const { monk_score, sushi_score, pathiri_score, note } = body;

  if (typeof monk_score !== "number" || typeof sushi_score !== "number" || typeof pathiri_score !== "number") {
    return NextResponse.json({ error: "Invalid scores" }, { status: 400 });
  }

  const entry = await updateEntry(id, monk_score, sushi_score, pathiri_score, note ?? null);
  if (!entry) return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  return NextResponse.json({ entry });
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const { id: rawId } = await ctx.params;
  const id = parseInt(rawId);
  if (isNaN(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const ok = await deleteEntry(id);
  if (!ok) return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
