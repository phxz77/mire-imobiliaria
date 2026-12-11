import { NextResponse, type NextRequest } from "next/server";
import { repository } from "@/lib/db";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const visitorCookie = {
  name: "mire_vid",
  options: {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  },
};

function visitorId(request: NextRequest) {
  return request.cookies.get(visitorCookie.name)?.value || crypto.randomUUID();
}

export async function GET(request: NextRequest) {
  const id = visitorId(request);
  const created = !request.cookies.get(visitorCookie.name)?.value;
  const repo = repository();
  const ids = await repo.favoriteIds(id);
  const response = NextResponse.json({ ids });
  if (created) response.cookies.set(visitorCookie.name, id, visitorCookie.options);
  return response;
}

export async function POST(request: NextRequest) {
  if (!rateLimit(`fav:${clientKey(request.headers.get("x-forwarded-for"))}`, 40, 10 * 60 * 1000)) {
    return NextResponse.json({ message: "Muitas alterações em sequência." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { propertyId?: string } | null;
  const propertyId = String(body?.propertyId ?? "");
  if (!propertyId || propertyId.length > 80) return NextResponse.json({ message: "Imóvel inválido." }, { status: 400 });
  const repo = repository();
  const property = await repo.getPropertyById(propertyId);
  if (!property || !property.published || property.status !== "available") {
    return NextResponse.json({ message: "Este imóvel não está na vitrine." }, { status: 404 });
  }
  const id = visitorId(request);
  const created = !request.cookies.get(visitorCookie.name)?.value;
  const ids = await repo.toggleFavorite(id, propertyId);
  const response = NextResponse.json({ ids });
  if (created) response.cookies.set(visitorCookie.name, id, visitorCookie.options);
  return response;
}
