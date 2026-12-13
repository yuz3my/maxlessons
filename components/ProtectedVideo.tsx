'use client';

import { useEffect, useState } from 'react';

// Player sem botão de download, sem menu de clique direito, sem picture-in-picture,
// com o nome da aluna passeando por cima (se alguém gravar a tela e vazar, dá pra saber quem foi).
const SPOTS = [
  { top: '8%', left: '6%' },
  { top: '70%', left: '60%' },
  { top: '40%', left: '30%' },
  { top: '15%', left: '62%' },
  { top: '78%', left: '8%' },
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
      <span className="watermark" style={SPOTS[spot]} aria-hidden>{watermark}</span>
    </div>
  );
}
