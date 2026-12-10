// Firma una URL PUT de Cloudflare R2 para que el navegador suba la foto directo al bucket.
// El servidor nunca recibe el archivo: solo revisa quién sube, el tipo y el peso, y firma.
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { isAdmin } from "@/lib/auth";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX = 8 * 1024 * 1024; // 8 MB

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET) {
    return NextResponse.json({ error: "R2 no está configurado" }, { status: 501 });
  }

  const body = (await req.json().catch(() => ({}))) as { contentType?: string; size?: number };
  const ext = TYPES[body.contentType ?? ""];
  if (!ext) return NextResponse.json({ error: "Solo JPG, PNG o WebP" }, { status: 400 });
  if (!body.size || body.size > MAX) return NextResponse.json({ error: "Máximo 8 MB por foto" }, { status: 400 });

  const key = `uploads/admin/${randomUUID()}.${ext}`;
  const s3 = new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
  });
  const url = await getSignedUrl(
    s3,
    new PutObjectCommand({ Bucket: R2_BUCKET, Key: key, ContentType: body.contentType, ContentLength: body.size }),
    { expiresIn: 300 }
  );
  return NextResponse.json({ url, key });
}
