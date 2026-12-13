import { getSession } from '@/lib/session';
import { supabaseAdmin } from '@/lib/supabase/admin';

// O vídeo passa pelo site: o link do Supabase nunca chega no navegador.
// Cada pedaço do vídeo confere o login, então copiar o link pra outra pessoa não funciona.
export const runtime = 'nodejs';
export const maxDuration = 60;

const PASS = ['content-type', 'content-length', 'content-range', 'accept-ranges', 'last-modified', 'etag'];

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { profile } = await getSession();
  if (!profile || !(profile.unlocked || profile.role === 'teacher')) {
    return new Response('not allowed', { status: 403 });
  }

  const db = supabaseAdmin();
  const { data: lesson } = await db.from('lessons').select('video_path').eq('id', id).maybeSingle();
  if (!lesson?.video_path) return new Response('not found', { status: 404 });

  // Link interno de 60 segundos, usado só aqui no servidor
  const { data: signed } = await db.storage.from('lesson-videos').createSignedUrl(lesson.video_path, 60);
  if (!signed?.signedUrl) return new Response('unavailable', { status: 502 });

  const range = req.headers.get('range');
  const upstream = await fetch(signed.signedUrl, { headers: range ? { Range: range } : {}, cache: 'no-store' });
  if (!upstream.ok && upstream.status !== 206) return new Response('unavailable', { status: 502 });

  const headers = new Headers();
  for (const h of PASS) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }
  headers.set('Cache-Control', 'private, no-store');
  headers.set('Content-Disposition', 'inline');
  headers.set('X-Robots-Tag', 'noindex');

  return new Response(upstream.body, { status: upstream.status, headers });
}
