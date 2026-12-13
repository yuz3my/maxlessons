const PINK = 0xff2e88;
const site = () => process.env.NEXT_PUBLIC_SITE_URL ?? '';

export function codeDM(code: string, robloxName: string) {
  return {
    embeds: [
      {
        title: 'your code is here ✦',
        description:
          `Purchase confirmed for **${robloxName}** on Roblox.\n\n` +
          `Your code:\n\`\`\`${code}\`\`\`\n` +
          `Enter it at ${site()}/unlock. It only works once, so don't share it.`,
        color: PINK,
        footer: { text: 'Max Commissions Lessons' },
      },
    ],
  };
}

export function codeEmail(code: string, robloxName: string) {
  return `
  <div style="background:#0b0b0e;padding:32px;font-family:Arial,sans-serif;color:#f3f1f6">
    <div style="max-width:480px;margin:0 auto;background:#1c1c24;border-radius:18px;padding:28px;border:1px solid #2c2c38">
      <p style="margin:0 0 6px;color:#ff2e88;font-weight:bold;letter-spacing:2px;font-size:12px">MAX COMMISSIONS LESSONS</p>
      <h1 style="margin:0 0 16px;font-size:26px">your code is here ✦</h1>
      <p style="color:#c9c6d1;line-height:1.5">Purchase confirmed for <b>${robloxName}</b> on Roblox.</p>
      <p style="background:#fff;color:#111;font-size:24px;font-weight:bold;text-align:center;padding:16px;border-radius:12px;letter-spacing:2px">${code}</p>
      <p style="color:#c9c6d1;line-height:1.5">Enter it at <a style="color:#ff8fc1" href="${site()}/unlock">${site()}/unlock</a>. It only works once.</p>
    </div>
  </div>`;
}

export type LessonLite = { id: string; title: string; summary: string | null; cover_url: string | null };

export function lessonDM(lesson: LessonLite) {
  return {
    embeds: [
      {
        title: `new lesson: ${lesson.title}`,
        description: lesson.summary || 'Max just posted a new lesson.',
        url: `${site()}/lessons/${lesson.id}`,
        color: PINK,
        ...(lesson.cover_url ? { image: { url: lesson.cover_url } } : {}),
        footer: { text: 'Max Commissions Lessons · turn alerts off in /account on the site' },
      },
    ],
  };
}
