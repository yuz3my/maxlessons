import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { supabaseAdmin } from '@/lib/supabase/admin';

// Dá pra Max um link de upload de uso único: o vídeo vai direto do navegador pro
// Supabase (a Vercel não aceita arquivos grandes passando por ela).
export async function POST(req: Request) {
  const { profile } = await getSession();
  if (profile?.role !== 'teacher') return NextResponse.json({ ok: false, error: 'Only Max can upload.' }, { status: 403 });

  const { filename } = await req.json().catch(() => ({}));
  const ext = String(filename ?? '').split('.').pop()?.toLowerCase();
  if (!ext || !['mp4', 'webm', 'mov'].includes(ext)) {
    return NextResponse.json({ ok: false, error: 'The video has to be .mp4, .webm or .mov.' }, { status: 400 });
  }

  const path = `${crypto.randomUUID()}.${ext}`;
  const { data, error } = await supabaseAdmin().storage.from('lesson-videos').createSignedUploadUrl(path);
  if (error || !data) return NextResponse.json({ ok: false, error: "Couldn't prepare the upload." }, { status: 500 });
  return NextResponse.json({ ok: true, path: data.path, token: data.token });
}
