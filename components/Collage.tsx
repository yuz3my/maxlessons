import type { CSSProperties } from 'react';

// Parede de "fotos" coladas com fita — tudo em CSS, sem imagens de ninguém.
const snaps = [
  { cap: 'mannequin', cls: 's1', rot: -6 },
  { cap: 'trusted by big brands ✦', cls: 's2', rot: 4 },
  { cap: 'textures', cls: 's3', rot: -3 },
  { cap: 'UV map', cls: 's4', rot: 7 },
  { cap: 'MAX ★', cls: 's5', rot: -9 },
];

export default function Collage() {
  return (
    <div className="wall" aria-hidden>
      {snaps.map((s) => (
        <figure key={s.cls} className={`snap ${s.cls}`} style={{ '--r': `${s.rot}deg` } as CSSProperties}>
          <span className="tape" />
          <div className="photo" />
          <figcaption className="marker">{s.cap}</figcaption>
        </figure>
      ))}
      <span className="star st1">✶</span>
      <span className="star st2">✦</span>
      <span className="scribble marker">commissions not open (yet) ♡</span>
    </div>
  );
}
