'use client';
import { memo, useId } from 'react';
import type { AvatarSpec } from '@/data/avatarParts';

export function shade(c: string, amt: number) {
  const n = parseInt(c.slice(1), 16);
  const t = amt < 0 ? 0 : 255;
  const k = Math.abs(amt);
  const ch = (v: number) => Math.round(v + (t - v) * k);
  return `#${((1 << 24) | (ch(n >> 16) << 16) | (ch((n >> 8) & 255) << 8) | ch(n & 255)).toString(16).slice(1)}`;
}

const FACE_PATHS = [
  'M200 70C242 70 256 102 256 138C256 184 228 214 200 214C172 214 144 184 144 138C144 102 158 70 200 70Z', // oval
  'M200 74C246 74 260 106 260 144C260 188 232 212 200 212C168 212 140 188 140 144C140 106 154 74 200 74Z', // round
  'M200 72C240 72 256 98 256 136L252 182C240 204 222 213 200 213C178 213 160 204 148 182L144 136C144 98 160 72 200 72Z', // square
  'M200 72C248 72 262 104 254 142C244 182 220 214 200 216C180 214 156 182 146 142C138 104 152 72 200 72Z', // heart
  'M200 64C238 64 252 98 252 142C252 192 226 224 200 224C174 224 148 192 148 142C148 98 162 64 200 64Z', // long
  'M200 70C234 70 250 100 258 138C248 172 224 214 200 216C176 214 152 172 142 138C150 100 166 70 200 70Z', // diamond
];

type Crop = 'full' | 'bust' | 'head';
const VIEWS: Record<Crop, string> = { full: '60 20 280 620', bust: '90 40 220 260', head: '110 40 180 200' };

function Avatar({ spec: s, crop = 'full', className = '', label, idle }: { spec: AvatarSpec; crop?: Crop; className?: string; label?: string; idle?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const g = (name: string) => `url(#${uid}${name})`;
  const F = s.gender === 'F';
  const hairDark = shade(s.hairColor, -0.35);
  const skinShade = shade(s.skin, -0.18);
  const lips = s.lipColor ?? shade(s.skin, -0.28);
  // body widths
  const sh = F ? 62 : 76, waist = F ? 40 : 54, hip = F ? 58 : 54;
  const skirt = s.bottom === 2 || s.bottom === 3;
  const legEnd = s.bottom === 2 ? 470 : s.bottom === 3 ? 545 : s.bottom === 4 ? 455 : 590;

  const grad = (name: string, c: string, a = 0.14, b = -0.28) => (
    <linearGradient id={uid + name} key={name} x1="0" x2="1" y1="0" y2="0.35">
      <stop offset="0" stopColor={shade(c, -0.08)} />
      <stop offset="0.35" stopColor={shade(c, a)} />
      <stop offset="1" stopColor={shade(c, b)} />
    </linearGradient>
  );

  const covered = s.hat === 4 || s.hat === 5; // turban / headscarf hide most hair

  const backHair = () => {
    if (covered) return null;
    const f = g('hair');
    switch (s.hair) {
      case 6: return <circle cx="200" cy="122" r="86" fill={f} />;
      case 11: return <path d="M136 130C130 60 270 60 264 130L270 214Q235 232 226 200L174 200Q165 232 130 214Z" fill={f} />;
      case 12: return <path d="M138 128C136 52 264 52 262 128L278 350Q240 366 228 330L172 330Q160 366 122 350Z" fill={f} />;
      case 13: return <path d="M138 126C132 50 268 50 262 126C290 170 252 200 282 240C300 278 262 300 276 330Q240 352 222 320L178 320Q160 352 124 330C138 300 100 278 118 240C148 200 110 170 138 126Z" fill={f} />;
      case 14: return <g fill={f}>{[[142, 110, 30], [258, 110, 30], [128, 150, 30], [272, 150, 30], [130, 196, 30], [270, 196, 30], [140, 240, 28], [260, 240, 28], [164, 270, 24], [236, 270, 24], [200, 80, 44]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>;
      case 15: return <g fill={f}>{[136, 264].map((x) => <g key={x}>{Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={x + (i % 2 ? 4 : -4)} cy={170 + i * 19} rx="13" ry="14" />)}<circle cx={x} cy={344} r="8" fill={s.neckColor} /></g>)}</g>;
      case 16: return <circle cx="200" cy="56" r="30" fill={f} />;
      case 17: return <path d="M240 92C304 84 300 190 278 260Q258 250 262 212C272 166 256 134 236 128Z" fill={f} />;
      case 18: return <g stroke={s.hairColor} strokeWidth="11" strokeLinecap="round" fill="none">{[-64, -52, -40, 40, 52, 64].map((dx, i) => <path key={i} d={`M${200 + dx * 0.7} 100Q${200 + dx * 1.25} 170 ${200 + dx * 1.15} ${250 + (i % 3) * 16}`} />)}</g>;
      default: return null;
    }
  };

  const frontHair = () => {
    if (covered) return null;
    const f = g('hair');
    const cap = 'M144 134C138 62 180 52 200 52C232 52 262 68 256 134C250 108 240 98 232 94C210 104 176 100 160 98C150 108 147 118 144 134Z';
    const part = <path d="M144 140C134 70 176 48 204 50C246 50 268 80 256 140C250 110 244 100 236 92C214 108 186 92 172 84C166 104 150 112 144 140Z" fill={f} />;
    switch (s.hair) {
      case 0: return <ellipse cx="180" cy="92" rx="16" ry="7" fill="#fff" opacity=".18" transform="rotate(-25 180 92)" />;
      case 1: return <path d={cap} fill={s.hairColor} opacity=".75" />;
      case 3: return <><path d={cap} fill={f} /><g stroke={shade(s.hairColor, 0.25)} strokeWidth="1.6" fill="none" opacity=".6"><path d="M162 92Q188 56 240 76" /><path d="M172 94Q200 64 248 92" /><path d="M156 100Q170 68 214 60" /></g></>;
      case 4: return <path d="M144 134C136 80 160 64 178 66C170 34 236 30 250 62C264 74 262 110 256 134C248 104 236 96 222 90C200 104 170 96 160 100C150 110 147 122 144 134Z" fill={f} />;
      case 5: return <g fill={f}>{[[152, 108], [158, 86], [176, 70], [198, 62], [222, 68], [240, 82], [248, 106], [176, 88], [200, 82], [224, 90]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="17" />)}</g>;
      case 6: return <path d="M146 128C140 60 260 60 254 128C236 86 164 86 146 128Z" fill={f} />;
      case 7: return <><circle cx="200" cy="48" r="20" fill={f} /><path d={cap} fill={f} /></>;
      case 8: return <path d="M144 138C142 112 146 90 162 82C156 102 158 112 150 128ZM256 138C258 112 254 90 238 82C244 102 242 112 250 128Z" fill={f} />;
      case 9: return <path d="M144 136C132 72 150 42 204 40C252 38 268 76 256 136C250 100 236 88 222 84C196 92 168 80 160 100C150 110 147 122 144 136Z" fill={f} />;
      case 10: return <path d="M142 150C130 66 178 50 206 52C252 52 270 92 258 150C250 120 244 104 232 96C200 120 172 112 150 130Z" fill={f} />;
      case 11: case 12: case 13: return part;
      case 14: return <g fill={f}>{[[156, 94, 18], [176, 76, 20], [202, 70, 22], [228, 78, 20], [246, 96, 17]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>;
      case 15: case 16: case 17: return <path d={cap} fill={f} />;
      case 18: return <g><path d={cap} fill={f} /><g stroke={hairDark} strokeWidth="3" fill="none">{[164, 182, 200, 218, 236].map((x) => <path key={x} d={`M200 56Q${x} 68 ${x} 96`} />)}</g></g>;
      default: return <path d={cap} fill={f} />;
    }
  };

  const eyes = () => {
    const ry = [7, 9.5, 5, 6.5, 6.5][s.eyes];
    const tilt = s.eyes === 4 ? 9 : 0;
    return [-1, 1].map((d) => {
      const x = 200 + d * 25;
      return (
        <g key={d} transform={`rotate(${-d * tilt} ${x} 138)`}>
          <ellipse cx={x} cy="139" rx="14" ry={ry + 4} fill={skinShade} opacity=".25" />
          <path d={`M${x - 12} 139Q${x} ${139 - ry * 1.7} ${x + 12} 139Q${x} ${139 + ry * 1.5} ${x - 12} 139Z`} fill="#fdfbf8" />
          <circle cx={x} cy="139" r={Math.min(ry, 6)} fill={s.eyeColor} />
          <circle cx={x} cy="139" r={Math.min(ry, 6) * 0.5} fill="#0b0705" />
          <circle cx={x + 2} cy="137" r="1.7" fill="#fff" />
          <path d={`M${x - 13} 139Q${x} ${139 - ry * 1.85} ${x + 13} 139`} stroke={F ? '#20120d' : hairDark} strokeWidth={F ? 3 : 2.2} fill="none" strokeLinecap="round" />
          {F && <path d={`M${x + d * 12} 137l${d * 5} -4`} stroke="#20120d" strokeWidth="2" strokeLinecap="round" />}
          {s.eyes === 3 && <path d={`M${x - 12} 133Q${x} 127 ${x + 12} 133`} stroke={skinShade} strokeWidth="3" fill="none" />}
        </g>
      );
    });
  };

  const brows = () => {
    const d = ['M-14 3Q0 -5 14 1', 'M-14 0L14 -1', 'M-14 4Q2 -12 14 2', 'M-15 3Q0 -6 15 1'][s.brows];
    return [-1, 1].map((side) => (
      <path key={side} d={d} transform={`translate(${200 + side * 25} 122) scale(${-side} 1)`} stroke={s.hair === 0 && s.age > 60 ? '#9a9a9a' : hairDark} strokeWidth={s.brows === 3 ? 7 : F ? 3 : 4.5} fill="none" strokeLinecap="round" />
    ));
  };

  const nose = () => {
    const paths = [
      'M197 140Q196 158 192 164Q200 172 208 164', 'M196 136L193 166Q200 171 209 166', 'M196 134Q190 152 196 156Q190 166 193 168Q201 173 210 166',
      'M196 140Q194 160 186 166Q192 174 200 170Q208 174 214 166', 'M198 136L196 168Q200 171 205 167', 'M197 142Q196 156 190 162Q198 168 208 160',
      'M196 134Q212 154 205 168Q199 175 192 168', 'M197 146Q196 160 188 165Q200 169 212 165',
    ];
    return <><path d={paths[s.nose]} stroke={shade(s.skin, -0.32)} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /><ellipse cx="203" cy="158" rx="3.5" ry="6" fill="#fff" opacity=".16" /></>;
  };

  const mouth = () => {
    switch (s.mouth) {
      case 1: return <g><path d="M178 182Q200 210 222 182Q200 190 178 182Z" fill="#4a1c1c" /><path d="M182 184Q200 190 218 184L214 189Q200 194 186 189Z" fill="#fff" /><path d="M178 182Q200 190 222 182M178 182Q200 210 222 182" stroke={lips} strokeWidth="3" fill="none" strokeLinecap="round" /></g>;
      case 2: return <path d="M184 188Q200 185 216 188Q200 196 184 188Z" fill={lips} stroke={lips} strokeWidth="2" strokeLinejoin="round" />;
      case 3: return <path d="M183 189Q204 194 218 181" stroke={lips} strokeWidth="4" fill="none" strokeLinecap="round" />;
      case 4: return <g fill={lips}><path d="M180 187Q190 178 200 183Q210 178 220 187Z" /><path d="M180 188Q200 206 220 188Z" opacity=".9" /></g>;
      default: return <g><path d="M181 184Q200 199 219 184Q200 205 181 184Z" fill={lips} /><path d="M181 184Q200 199 219 184" stroke={shade(lips, -0.25)} strokeWidth="2" fill="none" strokeLinecap="round" /></g>;
    }
  };

  const facialHair = () => {
    const f = g('hair');
    switch (s.facialHair) {
      case 1: return <path d="M150 158Q156 208 200 214Q244 208 250 158Q236 186 222 176Q200 166 178 176Q164 186 150 158Z" fill={hairDark} opacity=".22" />;
      case 2: return <path d="M180 180Q190 170 200 176Q210 170 220 180Q210 182 200 180Q190 182 180 180Z" fill={f} />;
      case 3: return <path d="M168 190Q174 168 200 174Q226 168 232 190Q214 180 200 184Q186 180 168 190Z" fill={f} />;
      case 4: return <path d="M180 179Q200 170 220 179L214 184Q200 180 186 184ZM186 200Q200 195 214 200Q212 224 200 224Q188 224 186 200Z" fill={f} />;
      case 5: return <path d="M147 146Q150 214 200 222Q250 214 253 146Q244 176 226 176Q214 168 200 172Q186 168 174 176Q156 176 147 146ZM184 188Q200 200 216 188Q200 184 184 188Z" fill={f} fillRule="evenodd" />;
      case 6: return <path d="M147 146Q146 222 176 248Q200 280 224 248Q254 222 253 146Q244 176 226 176Q214 168 200 172Q186 168 174 176Q156 176 147 146ZM184 188Q200 200 216 188Q200 184 184 188Z" fill={f} fillRule="evenodd" />;
      default: return null;
    }
  };

  const glasses = () => {
    if (!s.glasses) return null;
    const frame = s.glasses === 4 ? '#c9a23a' : s.glasses === 3 ? '#9aa3ad' : '#1b1b20';
    const lens = s.glasses === 6 ? '#14161c' : '#bfe3ff';
    const op = s.glasses === 6 ? 0.92 : 0.18;
    const shapes = [null,
      <circle key="l" cx="0" cy="0" r="18" />,
      <rect key="l" x="-19" y="-13" width="38" height="26" rx="5" />,
      <rect key="l" x="-18" y="-11" width="36" height="22" rx="9" />,
      <path key="l" d="M-19 -11H19Q22 18 0 17Q-21 16 -19 -11Z" />,
      <path key="l" d="M-20 -14Q-4 -12 17 -9Q18 14 0 14Q-18 12 -20 -14Z" />,
      <rect key="l" x="-20" y="-13" width="40" height="27" rx="11" />,
    ];
    return (
      <g stroke={frame} strokeWidth={s.glasses === 3 ? 1.6 : 3}>
        {[-1, 1].map((d) => <g key={d} transform={`translate(${200 + d * 27} 140) scale(${-d} 1)`} fill={lens} fillOpacity={op}>{shapes[s.glasses]}</g>)}
        <path d="M192 136Q200 130 208 136M145 134L156 137M255 134L244 137" fill="none" />
      </g>
    );
  };

  const hat = () => {
    const f = g('hat');
    switch (s.hat) {
      case 1: return <g fill={f}><path d="M146 104C146 44 254 44 254 104Z" /><path d="M150 100Q200 86 250 100L282 112Q230 104 150 108Z" fill={shade(s.hatColor, -0.3)} /><circle cx="200" cy="58" r="5" /></g>;
      case 2: return <g fill={f}><path d="M138 100C120 56 200 36 252 58C292 76 270 106 244 98Q196 82 138 100Z" /><rect x="204" y="44" width="5" height="12" rx="2" /></g>;
      case 3: return <g fill={f}><path d="M156 92C156 30 244 30 244 92Z" /><ellipse cx="200" cy="92" rx="82" ry="14" /><path d="M158 74H242V86H158Z" fill={shade(s.hatColor, -0.45)} /></g>;
      case 4: return <g fill={f}><path d="M140 118C126 34 274 34 260 118C236 88 164 88 140 118Z" /><g stroke={shade(s.hatColor, -0.3)} strokeWidth="3" fill="none"><path d="M148 96Q190 50 250 76" /><path d="M160 92Q210 66 256 100" /></g><circle cx="200" cy="74" r="7" fill="#e5b93b" /></g>;
      case 5: return <path d="M200 46C270 46 272 120 268 168C274 206 290 240 282 262Q252 262 238 222C262 188 260 130 250 112C232 84 168 84 150 112C140 130 138 188 162 222Q148 262 118 262C110 240 126 206 132 168C128 120 130 46 200 46Z" fill={f} />;
      case 6: return <g fill={f}><path d="M140 108C128 30 272 30 260 108Q200 84 140 108Z" /><rect x="136" y="110" width="20" height="54" rx="9" /><rect x="244" y="110" width="20" height="54" rx="9" /></g>;
      case 7: return <g><path d="M158 84L152 38L177 62L200 30L223 62L248 38L242 84Z" fill="#e5b93b" stroke="#9c7413" strokeWidth="2.5" /><circle cx="200" cy="70" r="6" fill="#c8202f" /><circle cx="174" cy="73" r="4" fill="#1f5fbf" /><circle cx="226" cy="73" r="4" fill="#1f5fbf" /></g>;
      case 8: return <g fill="#e2c98d"><ellipse cx="200" cy="94" rx="104" ry="18" /><path d="M156 92C156 36 244 36 244 92Z" /><path d="M157 76Q200 86 243 76L244 90Q200 100 156 90Z" fill={s.hatColor} /></g>;
      default: return null;
    }
  };

  const torso = `M${200 - sh} 264Q${200 - sh + 4} 238 180 232L220 232Q${200 + sh - 4} 238 ${200 + sh} 264L${200 + waist} 372L${200 + hip} 398H${200 - hip}L${200 - waist} 372Z`;
  const arm = (d: number) => {
    const x = 200 + d * sh;
    return `M${x - d * 14} 244Q${x + d * 12} 250 ${x + d * 14} 288L${x + d * 22} 408Q${x + d * 12} 418 ${x + d * 2} 408L${x - d * 16} 290Z`;
  };
  const robe = s.shirt === 5;
  const sleeveLong = s.shirt !== 1 || s.coat > 0 && s.coat !== 6;
  const sleeveColor = s.coat && s.coat !== 6 ? s.coatColor : s.shirtColor;

  const legs = () => {
    const pant = g('bottom');
    return (
      <g>
        {/* skin legs show under skirts and shorts */}
        {(skirt || s.bottom === 4) && [-1, 1].map((d) => <path key={d} d={`M${200 + d * 8} 400H${200 + d * 46}L${200 + d * 32} 594H${200 + d * 12}Z`} fill={g('skin')} />)}
        {/* socks */}
        {[-1, 1].map((d) => <path key={d} d={`M${200 + d * 11} 556H${200 + d * 35}L${200 + d * 31} 598H${200 + d * 12}Z`} fill={s.sockColor} />)}
        {skirt ? (
          <path d={`M${200 - waist} 370H${200 + waist}L${200 + hip + (s.bottom === 3 ? 30 : 4)} ${legEnd}Q200 ${legEnd + 12} ${200 - hip - (s.bottom === 3 ? 30 : 4)} ${legEnd}Z`} fill={pant} />
        ) : (
          <g fill={pant}>
            {[-1, 1].map((d) => <path key={d} d={`M${200 - d * 2} 384H${200 + d * hip}L${200 + d * (s.bottom === 4 ? 44 : 38)} ${s.bottom === 4 ? legEnd : 578}H${200 + d * (s.bottom === 4 ? 6 : 9)}L${200 - d * 2} 420Z`} />)}
            {s.bottom === 1 && <path d="M200 398V424M170 392Q180 404 164 410M230 392Q220 404 236 410" stroke={shade(s.bottomColor, 0.35)} strokeWidth="1.5" fill="none" strokeDasharray="4 3" />}
          </g>
        )}
        <rect x={200 - waist - 1} y="370" width={waist * 2 + 2} height="12" fill={shade(s.bottomColor, -0.4)} />
        <rect x="193" y="370" width="14" height="12" rx="2" fill="#d8b04a" />
      </g>
    );
  };

  const shoes = () => [-1, 1].map((d) => {
    const x = 200 + d * 22;
    const f = g('shoe');
    return (
      <g key={d} transform={`translate(${x} 596) scale(${d} 1)`}>
        {s.shoes === 3 ? <path d="M-10 -2Q4 -6 14 4Q30 8 28 15H6L2 6L-8 8L-9 24H-12Z" fill={f} /> : <path d="M-13 -6H11Q14 2 28 6Q34 10 31 18H-13Z" fill={f} />}
        {s.shoes === 4 && <path d="M-13 13H31V19H-13ZM-2 -2l10 6M-4 3l10 6" stroke="#fff" strokeWidth="2.5" fill="#fff" />}
        {s.shoes === 2 && (() => {
          const out = skirt || s.bottom === 4 ? 15 : 24, inn = skirt || s.bottom === 4 ? 15 : 20;
          return <g><path d={`M${-inn} -54H${out}L17 -4L19 8H-14Z`} fill={f} /><rect x={-inn - 2} y="-58" width={inn + out + 4} height="9" rx="4" fill={shade(s.shoeColor, -0.3)} /><path d={`M${out - 7} -46L12 -6`} stroke="#fff" strokeOpacity=".22" strokeWidth="3" fill="none" strokeLinecap="round" /></g>;
        })()}
        {s.shoes === 0 && <path d="M2 -4q6 4 6 10" stroke="#fff" strokeOpacity=".35" strokeWidth="2" fill="none" />}
        <ellipse cx="14" cy="8" rx="7" ry="2.5" fill="#fff" opacity=".22" />
      </g>
    );
  });

  const shirt = () => (
    <g>
      <path d={torso} fill={g('shirt')} />
      {(s.shirt === 0 || s.shirt === 1) && <><path d="M180 232L200 256L186 266L174 240ZM220 232L200 256L214 266L226 240Z" fill={shade(s.shirtColor, 0.25)} stroke={shade(s.shirtColor, -0.25)} strokeWidth="1" /><path d="M200 256V370" stroke={shade(s.shirtColor, -0.2)} strokeWidth="2" />{[282, 310, 338].map((y) => <circle key={y} cx="200" cy={y} r="2.6" fill={shade(s.shirtColor, -0.4)} />)}</>}
      {s.shirt === 2 && <path d="M180 212Q200 224 220 212V240Q200 252 180 240Z" fill={g('shirt')} stroke={shade(s.shirtColor, -0.3)} />}
      {s.shirt === 3 && <path d="M180 232Q200 290 220 232Z" fill={g('skin')} />}
      {s.shirt === 4 && <><path d="M178 234Q200 260 222 234" stroke={shade(s.shirtColor, -0.3)} strokeWidth="7" fill="none" /><path d={`M${200 - waist} 364H${200 + waist}`} stroke={shade(s.shirtColor, -0.3)} strokeWidth="10" /></>}
      {robe && <><path d={`M${200 - waist} 340L${200 - hip - 26} 560Q200 576 ${200 + hip + 26} 560L${200 + waist} 340Z`} fill={g('shirt')} /><path d="M180 232L226 300L200 560" stroke="#e5b93b" strokeWidth="6" fill="none" opacity=".85" /></>}
    </g>
  );

  const neckwear = () => {
    const c = g('neck');
    switch (s.neckwear) {
      case 1: return <path d="M193 250H207L204 262L212 342L200 358L188 342L196 262Z" fill={c} />;
      case 2: return <path d="M200 256L176 244V270ZM200 256L224 244V270ZM193 250h14v12h-14z" fill={c} />;
      case 3: return <path d="M172 228Q200 252 228 228L232 246Q200 272 168 246ZM208 252L226 330L206 334L196 260Z" fill={c} />;
      case 4: return <g><path d="M178 232Q200 282 222 232" stroke="#e5b93b" strokeWidth="3" fill="none" />{[[184, 250], [191, 260], [200, 264], [209, 260], [216, 250]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.4" fill="#f7f2e2" />)}</g>;
      case 5: return <g><path d={`M${200 - sh + 14} 248L${200 + waist} 350L${200 + waist - 6} 374L${200 - sh} 262Z`} fill={c} /><circle cx={200 + waist - 12} cy="352" r="8" fill="#e5b93b" /></g>;
      default: return null;
    }
  };

  const coat = () => {
    if (!s.coat) return null;
    const c = g('coat');
    const long = s.coat === 3 || s.coat === 5;
    const hem = long ? 500 : 412;
    const lapel = shade(s.coatColor, -0.2);
    const side = (d: number) => `M${200 + d * 20} 232Q${200 + d * (sh - 4)} 236 ${200 + d * sh} 264L${200 + d * waist} 368L${200 + d * (hip + (long ? 14 : 4))} ${hem}H${200 + d * (s.coat === 4 || s.coat === 5 ? 0 : 8)}L${200 + d * (s.coat === 4 || s.coat === 5 ? 0 : 6)} 340Z`;
    return (
      <g>
        {[-1, 1].map((d) => <path key={d} d={side(d)} fill={c} />)}
        {(s.coat === 1 || s.coat === 2 || s.coat === 3) && [-1, 1].map((d) => <path key={d} d={`M${200 + d * 20} 232L${200 + d * 38} 262L${200 + d * 27} 270L${200 + d * 34} 284L${200 + d * 6} 342L${200 + d * 14} 270Z`} fill={lapel} />)}
        {s.coat === 1 && <path d="M226 290l14 -3 2 9 -15 3Z" fill="#fff" />}
        {(s.coat === 1 || s.coat === 2 || s.coat === 3) && <><circle cx="200" cy="356" r="4" fill={shade(s.coatColor, -0.5)} /><circle cx="200" cy="384" r="4" fill={shade(s.coatColor, -0.5)} /></>}
        {s.coat === 4 && <g>{[266, 294, 322, 350].map((y) => <g key={y} fill="#e5b93b"><circle cx="186" cy={y} r="4" /><circle cx="214" cy={y} r="4" /></g>)}{[-1, 1].map((d) => <rect key={d} x={200 + d * (sh - 16) - 16} y="242" width="32" height="9" rx="4" fill="#e5b93b" />)}<rect x="222" y="276" width="26" height="8" fill="#c8202f" /><rect x="222" y="286" width="26" height="8" fill="#1f5fbf" /></g>}
        {s.coat === 5 && <><path d="M166 228Q200 262 234 228Q240 246 200 262Q160 246 166 228Z" fill="#efe9da" /><path d="M200 262V500" stroke={shade(s.coatColor, -0.45)} strokeWidth="3" /></>}
      </g>
    );
  };

  return (
    <svg viewBox={VIEWS[crop]} className={`${idle ? 'av-idle' : ''} ${className}`} role="img" aria-label={label ?? `${F ? 'Female' : 'Male'} character`}>
      <defs>
        {grad('hair', s.hairColor, 0.2, -0.3)}
        {grad('shirt', s.shirtColor, 0.1, -0.18)}
        {grad('coat', s.coatColor)}
        {grad('bottom', s.bottomColor)}
        {grad('shoe', s.shoeColor, 0.18, -0.35)}
        {grad('hat', s.hatColor)}
        {grad('neck', s.neckColor)}
        <radialGradient id={uid + 'skin'} cx="0.42" cy="0.38" r="0.72">
          <stop offset="0" stopColor={shade(s.skin, 0.14)} />
          <stop offset="0.65" stopColor={s.skin} />
          <stop offset="1" stopColor={shade(s.skin, -0.16)} />
        </radialGradient>
      </defs>
      {crop === 'full' && <ellipse cx="200" cy="616" rx="96" ry="13" fill="#000" opacity=".28" />}
      {backHair()}
      {legs()}
      {shoes()}
      <g className="av-body">
      {/* arms and hands */}
      {[-1, 1].map((d) => (
        <g key={d} className={d === 1 ? 'av-rest' : undefined}>
          <path d={arm(d)} fill={sleeveLong ? (sleeveColor === s.coatColor && s.coat && s.coat !== 6 ? g('coat') : g('shirt')) : g('skin')} />
          {!sleeveLong && <path d={`M${200 + d * (sh - 14)} 244Q${200 + d * (sh + 14)} 252 ${200 + d * (sh + 17)} 310L${200 + d * (sh - 8)} 312Z`} fill={g('shirt')} />}
          <ellipse cx={200 + d * (sh + 13)} cy="420" rx="10" ry="15" fill={g('skin')} />
        </g>
      ))}
      <path d="M182 190H218V236Q200 250 182 236Z" fill={g('skin')} />
      <path d="M182 196Q200 222 218 196V212Q200 232 182 212Z" fill="#000" opacity=".14" />
      {shirt()}
      {neckwear()}
      {coat()}
      {/* head */}
      <g className="av-head">
      {[-1, 1].map((d) => <g key={d}><ellipse cx={200 + d * 56} cy="146" rx="10" ry="16" fill={g('skin')} /><path d={`M${200 + d * 56} 138q${d * 5} 8 0 16`} stroke={skinShade} strokeWidth="2" fill="none" />{F && (s.neckwear === 4 || s.lipColor) && <circle cx={200 + d * 58} cy="166" r="4.5" fill="#e5b93b" />}</g>)}
      <path d={FACE_PATHS[s.face]} fill={g('skin')} />
      {[-1, 1].map((d) => <ellipse key={d} cx={200 + d * 34} cy="166" rx="13" ry="8" fill="#e0605a" opacity={F ? 0.16 : 0.07} />)}
      {s.age > 55 && <g stroke={skinShade} strokeWidth="1.6" fill="none" opacity=".75"><path d="M176 106Q200 101 224 106M181 97Q200 93 219 97" /><path d="M175 170Q170 184 176 196M225 170Q230 184 224 196" />{s.age > 65 && <path d="M160 147l-10 -3M161 152l-9 2M240 147l10 -3M239 152l9 2" />}</g>}
      {eyes()}
      {brows()}
      {nose()}
      {mouth()}
      {facialHair()}
      {frontHair()}
      {glasses()}
      {hat()}
      {idle && (
        <>
          <g className="av-blink" fill={s.skin}>{[-1, 1].map((d) => <ellipse key={d} cx={200 + d * 25} cy="139" rx="15" ry="11" />)}<path d="M162 140q13 6 26 0M212 140q13 6 26 0" stroke={hairDark} strokeWidth="2.5" fill="none" /></g>
          <g className="av-yawn"><ellipse cx="200" cy="190" rx="15" ry="18" fill="#4a1c1c" stroke={lips} strokeWidth="3" /><ellipse cx="200" cy="199" rx="9" ry="6" fill="#c2646a" /></g>
        </>
      )}
      </g>
      {/* the right hand comes up to the face now and then */}
      {idle && (
        <g className="av-raise">
          <path d={`M${200 + sh - 14} 246Q${200 + sh + 14} 254 ${200 + sh + 24} 334Q${200 + sh + 22} 356 ${200 + sh - 2} 348L214 236L232 222L${200 + sh - 2} 320L${200 + sh - 16} 290Z`} fill={sleeveLong ? (s.coat && s.coat !== 6 ? g('coat') : g('shirt')) : g('skin')} />
          <ellipse cx="220" cy="216" rx="13" ry="17" fill={g('skin')} stroke={skinShade} strokeWidth="1.5" transform="rotate(-28 220 216)" />
          <path d="M212 204q-4 6 -2 14M219 200q-4 8 -2 18" stroke={skinShade} strokeWidth="1.6" fill="none" />
        </g>
      )}
      </g>
    </svg>
  );
}

export default memo(Avatar);
