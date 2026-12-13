import Link from 'next/link';
import Collage from '@/components/Collage';

const steps = [
  { n: '01', t: 'buy the gamepass', d: 'On Roblox, straight from the lessons gamepass page.' },
  { n: '02', t: 'verify your username', d: 'We check your inventory to make sure the purchase went through.' },
  { n: '03', t: 'get your code', d: 'It lands in your Discord DMs or your email. One unique code, just for you.' },
  { n: '04', t: 'unlock everything', d: 'Paste the code here and every lesson opens up for you.' },
];

export default function Home() {
  return (
    <>
      <section className="hero container">
        <div>
          <span className="tag">✦ official max lessons</span>
          <h1 className="hero-title">
            <span className="chrome big">MAX</span>
            <span className="chrome mid">COMMISSIONS</span>
            <span className="sticker">lessons</span>
          </h1>
          <p className="lead">
            Learn to 3D model clothes for Roblox with Max, from the first mesh to a finished
            piece ready for your avatar. Buy the gamepass on Roblox, get your code and unlock everything here.
          </p>
          <p className="marker scrawl">talent doesn&apos;t only live in LA ✶</p>
          <div className="row">
            <Link className="btn btn-pink" href="/buy">get the lessons</Link>
            <Link className="btn btn-chrome" href="/lessons">see what&apos;s inside</Link>
          </div>
        </div>
        <Collage />
      </section>

      <section className="container steps">
        {steps.map((s) => (
          <div key={s.n} className="card step">
            <span className="tape" />
            <div className="step-n">{s.n}</div>
            <h3>{s.t}</h3>
            <p>{s.d}</p>
          </div>
        ))}
      </section>
    </>
  );
}
