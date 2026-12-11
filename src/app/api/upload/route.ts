import { NextResponse, type NextRequest } from "next/server";
import { getSessionEmail } from "@/lib/auth";
import { storeImage } from "@/lib/storage";

export async function POST(request: NextRequest) {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ message: "Acesso não autorizado." }, { status: 401 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ message: "Escolha uma imagem." }, { status: 400 });
  try {
    const url = await storeImage(file, "imoveis");
    return NextResponse.json({ url });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Falha no envio." }, { status: 400 });
  }
}
