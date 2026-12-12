import { petById } from '@/data/pets';
import { shade } from './Avatar';

export default function Pet({ id, className = '' }: { id: string; className?: string }) {
  const p = petById(id);
  const dark = shade(p.fur, -0.3);
  const eye = (x: number, y: number) => <g key={x}><circle cx={x} cy={y} r="6" fill="#16110d" /><circle cx={x + 2} cy={y - 2} r="2" fill="#fff" /></g>;
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={p.label}>
      <ellipse cx="100" cy="186" rx="62" ry="9" fill="#000" opacity=".25" />
      {p.body === 'quad' && <>
        <g className="pet-tail" style={{ transformOrigin: '138px 150px' }}>
          {p.tail === 'thin' && <path d="M136 160Q184 156 168 106" stroke={p.fur} strokeWidth="12" fill="none" strokeLinecap="round" />}
          {p.tail === 'curl' && <path d="M136 150Q182 130 160 100Q140 92 148 116" stroke={p.fur} strokeWidth="18" fill="none" strokeLinecap="round" />}
          {p.tail === 'bushy' && <><path d="M132 160Q196 170 176 104Q160 130 126 134Z" fill={p.fur} /><path d="M176 104Q184 124 180 138Q166 128 164 122Z" fill={p.belly} /></>}
          {p.tail === 'stub' && <circle cx="140" cy="154" r="14" fill={p.fur} />}
        </g>
        <path d="M60 182Q50 108 100 104Q150 108 140 182Z" fill={p.fur} />
        <ellipse cx="100" cy="152" rx="24" ry="30" fill={p.belly} />
        {[78, 122].map((x) => <ellipse key={x} cx={x} cy="178" rx="15" ry="9" fill={dark} />)}
        {p.ears === 'point' && <><path d="M58 70L56 20L92 48ZM142 70L144 20L108 48Z" fill={p.fur} /><path d="M64 60L63 33L82 49ZM136 60L137 33L118 49Z" fill="#f2a8a0" /></>}
        {p.ears === 'long' && <><ellipse cx="74" cy="30" rx="14" ry="36" fill={p.fur} transform="rotate(-14 74 30)" /><ellipse cx="126" cy="30" rx="14" ry="36" fill={p.fur} transform="rotate(14 126 30)" /><ellipse cx="74" cy="32" rx="7" ry="25" fill="#f2a8a0" transform="rotate(-14 74 32)" /><ellipse cx="126" cy="32" rx="7" ry="25" fill="#f2a8a0" transform="rotate(14 126 32)" /></>}
        {p.ears === 'round' && <><circle cx="62" cy="48" r="19" fill={p.fur} /><circle cx="138" cy="48" r="19" fill={p.fur} /><circle cx="62" cy="48" r="10" fill={p.belly === '#3b1d14' ? '#f6e7d8' : p.belly} /><circle cx="138" cy="48" r="10" fill={p.belly === '#3b1d14' ? '#f6e7d8' : p.belly} /></>}
        <circle cx="100" cy="84" r="46" fill={p.fur} />
        <ellipse cx="100" cy="103" rx="27" ry="20" fill={p.belly === '#3b1d14' ? '#f6e7d8' : p.belly} />
        {p.ears === 'flop' && <><ellipse cx="55" cy="88" rx="15" ry="33" fill={dark} transform="rotate(18 55 88)" /><ellipse cx="145" cy="88" rx="15" ry="33" fill={dark} transform="rotate(-18 145 88)" /></>}
        {[82, 118].map((x) => eye(x, 78))}
        <path d="M93 96h14l-7 8Z" fill="#2a1a16" /><path d="M100 104q-6 10 -14 5M100 104q6 10 14 5" stroke="#2a1a16" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </>}
      {p.body === 'bird' && <>
        <path d="M112 150L130 196L108 190L96 156Z" fill="#1f5fbf" />
        <ellipse cx="100" cy="112" rx="40" ry="56" fill={p.fur} />
        <path d="M108 90Q156 110 122 168Q104 140 108 90Z" fill="#1f5fbf" />
        <ellipse cx="88" cy="126" rx="20" ry="32" fill={p.belly} />
        <circle cx="92" cy="58" r="33" fill={p.fur} /><circle cx="82" cy="52" r="13" fill="#fff" />{eye(82, 52)}
        <path d="M66 56Q34 62 52 94Q62 76 76 76Z" fill="#e8a12a" />
        <path d="M84 166v16M108 166v16M70 184h62" stroke="#8a6a3a" strokeWidth="7" strokeLinecap="round" />
      </>}
      {p.body === 'shell' && <>
        {[56, 138].map((x) => <rect key={x} x={x} y="140" width="26" height="40" rx="12" fill={p.fur} />)}
        <path d="M40 156Q48 60 112 66Q174 74 170 156Z" fill={p.belly} />
        <path d="M70 112l24-18 30 8 6 28-24 18-30-8ZM94 94l-6-24M124 102l20-16M130 130l34 8M106 148l2 10M76 140l-22 10M70 112l-20-8" stroke="#c9ad6a" strokeWidth="4" fill="none" />
        <circle cx="46" cy="130" r="27" fill={p.fur} />{eye(38, 124)}<path d="M28 140q10 8 20 2" stroke="#2a3a16" strokeWidth="3" fill="none" />
      </>}
      {p.body === 'spiky' && <>
        {Array.from({ length: 17 }, (_, i) => { const a = Math.PI + (i / 16) * Math.PI; return <path key={i} d={`M${108 + Math.cos(a - 0.14) * 52} ${146 + Math.sin(a - 0.14) * 52}L${108 + Math.cos(a) * 82} ${146 + Math.sin(a) * 82}L${108 + Math.cos(a + 0.14) * 52} ${146 + Math.sin(a + 0.14) * 52}Z`} fill={dark} />; })}
        <path d="M44 176Q40 90 110 88Q172 96 166 176Z" fill={p.fur} />
        <path d="M26 154Q50 106 92 122Q112 166 70 178Q42 178 26 154Z" fill={p.belly} />{eye(62, 138)}<circle cx="28" cy="153" r="7" fill="#2a1a16" />
        {[70, 130].map((x) => <ellipse key={x} cx={x} cy="179" rx="13" ry="7" fill={dark} />)}
      </>}
    </svg>
  );
}
