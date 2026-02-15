import { adminDb } from '@/lib/firebase/admin';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const snap = await adminDb.doc(`properties/${id}`).get();
  if (!snap.exists) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const property = snap.data()!;
  const media = property.media || [];
  const coverImage = media.find((m: { is_cover: boolean }) => m.is_cover) || media[0];

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta property="og:title" content="${property.title}" />
  <meta property="og:description" content="${property.description || ''}" />
  <meta property="og:image" content="${coverImage?.url || ''}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${process.env.NEXT_PUBLIC_APP_URL}/properties/${id}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${property.title}" />
  <meta name="twitter:description" content="${property.description || ''}" />
  <meta name="twitter:image" content="${coverImage?.url || ''}" />
</head>
<body>
  <script>window.location.href = "${process.env.NEXT_PUBLIC_APP_URL}/properties/${id}";</script>
</body>
</html>`;

  return new NextResponse(html, {
    headers: { 'Content-Type': 'text/html' },
  });
}
