'use client';

import { useEffect, useState } from 'react';

// Player sem botão de download, sem menu de clique direito, sem picture-in-picture,
// com o nome da aluna passeando por cima (se alguém gravar a tela e vazar, dá pra saber quem foi).
const SPOTS = [
  { top: '8%', left: '5%' },
  { top: '62%', left: '40%' },
  { top: '38%', left: '22%' },
  { top: '12%', left: '45%' },
  { top: '68%', left: '5%' },
];

export default function ProtectedVideo({ src, watermark }: { src: string; watermark: string }) {
  const [spot, setSpot] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setSpot((s) => (s + 1) % SPOTS.length), 7000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="video protected" onContextMenu={(e) => e.preventDefault()}>
      <video
        src={src}
        controls
        playsInline
        preload="metadata"
        controlsList="nodownload noremoteplayback noplaybackrate"
        disablePictureInPicture
        disableRemotePlayback
        draggable={false}
        onContextMenu={(e) => e.preventDefault()}
      />
      <span className="logo-mark" aria-hidden>
        <b>MAX</b>
        <i>commissions lessons</i>
      </span>
      <span className="watermark" style={SPOTS[spot]} aria-hidden>{watermark}</span>
    </div>
  );
}
