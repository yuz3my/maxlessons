import { NextResponse, after } from 'next/server';
import { getSession } from '@/lib/session';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { notifyNewLesson } from '@/lib/notify';

export const maxDuration = 60;

async function requireTeacher() {
  const { user, profile } = await getSession();
  return profile?.role === 'teacher' ? user : null;
}

const httpsOrNull = (v: FormDataEntryValue | null) => {
  const s = String(v ?? '').trim();
  return /^https:\/\//i.test(s) ? s : null;
};

export async function POST(req: Request) {
  const user = await requireTeacher();
  if (!user) return NextResponse.json({ ok: false, error: 'Only Max can post.' }, { status: 403 });

  const fd = await req.formData();
  const title = String(fd.get('title') ?? '').trim();
  if (!title) return NextResponse.json({ ok: false, error: 'The lesson needs a title.' }, { status: 400 });

  const db = supabaseAdmin();
  let cover_url: string | null = null;
  const file = fd.get('cover');
  if (file instanceof File && file.size > 0) {
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ ok: false, error: 'The cover can be 5 MB max.' }, { status: 400 });
    }
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ ok: false, error: 'The cover has to be an image.' }, { status: 400 });
    }
    const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await db.storage.from('lesson-covers').upload(path, file, { contentType: file.type });
    if (error) return NextResponse.json({ ok: false, error: "Couldn't upload the cover." }, { status: 500 });
    cover_url = db.storage.from('lesson-covers').getPublicUrl(path).data.publicUrl;
  }

  const { data: lesson, error } = await db
    .from('lessons')
    .insert({
      title,
      summary: String(fd.get('summary') ?? '').trim() || null,
      body: String(fd.get('body') ?? '').trim() || null,
      video_url: httpsOrNull(fd.get('video_url')),
      cover_url,
      author_id: user.id,
    })
    .select('id,title,summary,cover_url')
    .single();
  if (error || !lesson) return NextResponse.json({ ok: false, error: "Couldn't save the lesson." }, { status: 500 });

  // As DMs saem depois da resposta, pra Max não ficar esperando.
  if (fd.get('notify') === 'on') after(() => notifyNewLesson(lesson));

  return NextResponse.json({ ok: true, id: lesson.id });
}

export async function DELETE(req: Request) {
  const user = await requireTeacher();
  if (!user) return NextResponse.json({ ok: false, error: 'Only Max can delete.' }, { status: 403 });
  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ ok: false }, { status: 400 });
  await supabaseAdmin().from('lessons').delete().eq('id', id);
  return NextResponse.json({ ok: true });
}
