/* eslint-disable @next/next/no-img-element */
export default function Avatar({ src, name, size = 40 }: { src: string | null; name: string; size?: number }) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) };
  return src ? (
    <img className="avatar" src={src} alt="" style={style} referrerPolicy="no-referrer" />
  ) : (
    <span className="avatar" style={style} aria-hidden>{(name[0] ?? '?').toUpperCase()}</span>
  );
}
