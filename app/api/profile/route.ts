import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function POST(req: Request) {
  const { user, profile } = await getSession();
  if (!user || !profile) return NextResponse.json({ ok: false, error: 'Log in first.' }, { status: 401 });

  const fd = await req.formData();
  const clean = (key: string, max: number) => {
    const v = String(fd.get(key) ?? '').trim().slice(0, max);
    return v || null;
  };

  const update: Record<string, unknown> = {
    display_name: clean('display_name', 40),
    pronouns: clean('pronouns', 30),
    bio: clean('bio', 300),
  };

  const db = supabaseAdmin();
  if (fd.get('remove_avatar') === '1') update.avatar_url = null;

  const file = fd.get('avatar');
  if (file instanceof File && file.size > 0) {
    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json({ ok: false, error: 'Profile picture can be 2 MB max.' }, { status: 400 });
    }
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ ok: false, error: 'Profile picture has to be an image.' }, { status: 400 });
    }
    const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error } = await db.storage.from('avatars').upload(path, file, { contentType: file.type });
    if (error) return NextResponse.json({ ok: false, error: "Couldn't upload the picture." }, { status: 500 });
    update.avatar_url = db.storage.from('avatars').getPublicUrl(path).data.publicUrl;
  }

  const { error } = await db.from('profiles').update(update).eq('id', user.id);
  if (error) return NextResponse.json({ ok: false, error: "Couldn't save your profile." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
