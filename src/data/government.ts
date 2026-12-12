import type { Effects } from '../lib/sim.ts';

export const SECTORS = ['health', 'education', 'family', 'housing', 'transport', 'safety', 'environment', 'tech'] as const;
export type Sector = (typeof SECTORS)[number];

/** cost is in treasury units: 1 unit = $100M. */
export interface Programme { id: string; title: string; text: string; cost: number; effects: Effects }
export interface Ministry { id: string; name: string; icon: string; about: string; sector?: Sector; programmes: Programme[]; proposals: Programme[] }

// "title|text|cost|effects" — effects use the letters in FX below
const FX: Record<string, keyof Effects> = { m: 'morale', s: 'score', t: 'treasury', e: 'economy', d: 'military', b: 'stability', H: 'health', E: 'education', F: 'family', O: 'housing', R: 'transport', S: 'safety', V: 'environment', T: 'tech', B: 'birth', P: 'plot', N: 'seats', A: 'friends' };
export const parseFx = (code: string): Effects =>
  Object.fromEntries(code.split(' ').filter(Boolean).map((t) => [FX[t[0]], Number(t.slice(1))]));
const P = (prefix: string, rows: string): Programme[] => rows.trim().split('\n').map((row, i) => {
  const [title, text, cost, fx] = row.split('|');
  return { id: `${prefix}${i}`, title, text, cost: Number(cost), effects: parseFx(fx) };
});

export const MINISTRIES: Ministry[] = [
  {
    id: 'finance', name: 'Treasury', icon: '💰', about: 'Taxes, spending, debt and the reserves.',
    programmes: P('fin', `
Sovereign wealth fund|Invest 10% of reserves abroad for long-term returns.|40|e+4 s+2
Tax collection drive|Digital filing to shrink unpaid tax from 8% to 3%.|8|e+2 t+22 m-1
Cost-of-living vouchers|$500 in vouchers for every household.|30|m+7 s+1
Cut government waste|Trim ministry budgets by 5% across the board.|0|t+18 m-3 b-2 s+1
Small business grants|Cover 70% of costs for 20,000 new firms.|22|e+5 m+2`),
    proposals: P('finp', `
Wealth tax on the top 1%|A 2% yearly levy on fortunes above $30M.|0|t+16 m+3 e-2
Borrow with 10-year bonds|Raise $3B now, pay 4% interest later.|0|t+30 b-3 s-1
Lower stamp duty|Cut home purchase duty from 4% to 2%.|10|O+3 m+2 e+1
Sugar tax|A 20% levy on sugary drinks.|0|t+6 H+4 m-2`),
  },
  {
    id: 'defence', name: 'Defence', icon: '🛡️', about: 'Army, navy, air force, cyber and national service.',
    programmes: P('def', `
Recruit soldiers|Add 5,000 full-time troops and raise pay 8%.|18|d+8 m-1
Buy fighter jets|A squadron of 12 modern jets.|60|d+20 s+1
Build warships|Four frigates to guard the sea lanes.|45|d+15 e+1
Air defence shield|Missile defence covering 100% of the capital.|35|d+10 S+3 m+2
Cyber command|500 specialists to defend banks and power.|20|d+6 T+3 b+2`),
    proposals: P('defp', `
Joint war games|Train 2,000 troops with friendly forces.|5|d+4 A+4
Extend national service|From 24 to 30 months.|0|d+10 m-6 e-1
Sell old equipment|Retire 15% of ageing vehicles.|0|t+12 d-4
Veterans' housing|Homes for 3,000 former soldiers.|9|O+2 m+3 d+1`),
  },
  {
    id: 'health', name: 'Health', icon: '🏥', about: 'Hospitals, clinics, medicine and mental health.', sector: 'health',
    programmes: P('hea', `
Build a general hospital|1,200 new beds, cutting waiting time 30%.|40|H+14 m+4 s+2
Free primary care|Clinic visits free for under-12s and over-65s.|24|H+10 m+5
Train nurses|Train 3,000 nurses and lift pay 10%.|16|H+8 m+2
Mental health lines|24-hour support in every district.|8|H+5 m+2 S+1
National health screening|Free yearly checks for everyone over 40.|12|H+7 s+1`),
    proposals: P('heap', `
Ban indoor smoking|Fines of $500, smoking rate to fall 4%.|0|H+5 m-1
Stockpile medicine|Six months of essential drugs in reserve.|10|H+4 b+3
Cheaper generic drugs|Cut prices of 200 medicines by 40%.|8|H+5 m+3
Daily exercise drive|Aim for 60% of adults to be active.|4|H+4 m+1`),
  },
  {
    id: 'education', name: 'Education', icon: '🎓', about: 'Schools, universities and lifelong training.', sector: 'education',
    programmes: P('edu', `
Build 20 schools|Cut class size from 34 to 26.|30|E+12 m+3
Raise teacher pay|A 12% raise to attract top graduates.|18|E+9 m+1
World-class university|A research campus for 15,000 students.|45|E+12 T+6 e+3 s+2
Free textbooks and meals|For all pupils from low-income homes.|12|E+6 m+4
Adult skills credits|$2,000 of training for every worker.|20|E+6 e+4`),
    proposals: P('edup', `
Coding in primary school|Two hours a week from age 8.|6|E+4 T+3
Cancel mid-year exams|Less stress, more projects.|0|m+4 E-2 H+2
Foreign scholarships|Send 500 top students abroad.|9|E+4 A+3
Longer school day|One extra hour for sport and arts.|7|E+5 m-3 H+1`),
  },
  {
    id: 'family', name: 'Families & Births', icon: '👶', about: 'Birth rate, childcare, parents and the elderly.', sector: 'family',
    programmes: P('fam', `
Baby bonus|$11,000 cash for each first and second child.|24|F+9 B+0.08 m+4
Cheap childcare|Cap full-day childcare at $300 a month.|22|F+10 B+0.07 m+4 e+2
Six months parental leave|Paid leave shared between both parents.|18|F+8 B+0.06 m+5 e-1
Housing priority for parents|New flats go to families with children first.|10|F+5 B+0.04 O+2
Fertility treatment support|Pay 75% of IVF costs for three cycles.|8|F+4 B+0.03 m+1`),
    proposals: P('famp', `
Four-day week for parents|Parents of under-6s work 32 hours.|8|F+6 B+0.04 e-2 m+4
Elder care centres|One in every neighbourhood.|12|F+4 H+3 m+3
Flexible work right|Staff may ask to work from home 2 days.|0|F+4 B+0.02 m+3 e+1
Matchmaking festivals|Government-backed social events.|3|F+2 B+0.01 m+1`),
  },
  {
    id: 'housing', name: 'Housing', icon: '🏘️', about: 'Homes, towns and land use.', sector: 'housing',
    programmes: P('hou', `
Build 50,000 flats|Priced at about 4 times yearly income.|48|O+15 m+6 e+2
Upgrade old estates|Lifts, roofs and parks for 100,000 homes.|22|O+8 m+4
Rent support|Cover 30% of rent for young workers.|14|O+6 m+3
Reclaim new land|Add room for 3 new towns.|40|O+7 e+4 V-4
Homeless shelters|A bed for every rough sleeper.|5|O+3 m+2 S+2`),
    proposals: P('houp', `
Cooling measures|Raise second-home tax to 20%.|0|O+5 m+2 e-2
Green building rule|All new towers must cut energy use 25%.|5|V+5 O+1
Redevelop the old quarter|Heritage kept, 4,000 homes added.|16|O+6 e+2 m+1
Lease top-up scheme|Help old flat owners keep value.|12|O+4 m+4`),
  },
  {
    id: 'transport', name: 'Transport', icon: '🚆', about: 'Rail, roads, ports and airports.', sector: 'transport',
    programmes: P('tra', `
New metro line|22 stations, 300,000 daily riders.|55|R+16 e+4 m+3
Expand the port|Capacity up 40%.|45|R+8 e+9
New airport terminal|Room for 25 million more passengers.|50|R+9 e+7 s+2
Electric buses|Replace 60% of the bus fleet.|18|R+6 V+6 m+2
Fix the roads|Resurface 500 km.|8|R+5 m+2`),
    proposals: P('trap', `
Free public transport at peak|Fares waived 7am to 9am.|12|R+4 m+6 V+2
Congestion charge|$5 to drive into the centre.|0|t+10 V+4 m-4
Cycle network|300 km of protected lanes.|7|R+3 H+3 V+3
Night trains|Weekend service until 3am.|4|R+3 m+3 e+1`),
  },
  {
    id: 'home', name: 'Home Affairs', icon: '🚓', about: 'Police, borders, courts and emergencies.', sector: 'safety',
    programmes: P('hom', `
Hire police officers|2,000 more officers, response under 10 minutes.|18|S+11 m+3 b+2
Smart cameras|Cover 90% of public spaces.|14|S+10 T+2 m-2
Flood and fire defences|Drains, barriers and 15 fire stations.|24|S+8 V+3 b+3
Border scanners|Screen 100% of containers.|12|S+7 b+2
Court reform|Halve the average case wait.|10|S+5 b+5 s+2`),
    proposals: P('homp', `
Youth second-chance scheme|Training instead of jail for minor crimes.|4|S+3 E+2 m+2
Tougher drug laws|Minimum sentences doubled.|0|S+5 m-2 b+1
Skilled migration quota|Admit 25,000 skilled workers a year.|0|e+5 m-4 B+0.01
Community patrols|Volunteers in every block.|3|S+4 m+2`),
  },
  {
    id: 'environment', name: 'Environment', icon: '🌱', about: 'Water, energy, climate and green space.', sector: 'environment',
    programmes: P('env', `
Solar farms|Reach 30% clean electricity.|28|V+11 e+2 s+1
Desalination plants|Water self-sufficiency up to 75%.|30|V+8 b+5 H+2
Plant a million trees|Lower city heat by 2°C.|8|V+7 m+4 H+2
Sea wall|Protect the coast to 2100.|42|V+9 S+5 b+4
Recycling revolution|Recycle 70% of waste.|12|V+8 m+1`),
    proposals: P('envp', `
Carbon tax|$25 per tonne of emissions.|0|t+12 V+5 e-3 m-2
Plastic bag charge|10 cents a bag.|0|t+2 V+3 m-1
Marine reserve|Protect 20% of our waters.|3|V+5 A+2
Nuclear feasibility study|A small reactor by 2040?|6|T+4 V+2 m-2`),
  },
  {
    id: 'tech', name: 'Science & Digital', icon: '🛰️', about: 'Research, AI, internet and space.', sector: 'tech',
    programmes: P('tec', `
National AI push|Train 100,000 workers to use AI.|26|T+12 e+6 s+2
Research fund|Raise research spending to 2.5% of GDP.|34|T+14 e+4 E+3
Nationwide fibre and 6G|10 Gbps to every home.|22|T+10 e+4 m+2
Chip factory|12,000 high-skill jobs.|60|T+12 e+12 s+3
Satellite programme|Three satellites of our own.|30|T+9 d+5 s+3`),
    proposals: P('tecp', `
Digital ID for all|One login for every public service.|6|T+5 e+2 m-1
Online safety law|Platforms fined up to 10% of revenue.|0|S+4 T-1 m+2
Start-up visas|1,000 founders a year.|2|T+4 e+3
Robot subsidy|Pay 40% of factory automation.|12|T+4 e+5 m-3`),
  },
  {
    id: 'trade', name: 'Trade & Jobs', icon: '🏭', about: 'Industry, exports, wages and unions.',
    programmes: P('trd', `
Free trade zone|0% tariffs for exporters.|20|e+8 A+3
Tourism campaign|Target 20 million visitors.|14|e+6 m+1 A+2
Raise the minimum wage|Up 12% to $1,800 a month.|0|m+7 e-3 s+1
Job matching service|Place 80% of job seekers within 3 months.|9|e+4 m+3 E+1
Attract multinationals|15% tax breaks for new headquarters.|24|e+10 m-1 s+1`),
    proposals: P('trdp', `
Union partnership pact|Wages tied to productivity.|0|b+4 m+3 e+1
Export credit for farmers|Cheap loans for food firms.|8|e+3 V+2
Ban foreign takeovers|Protect key firms.|0|m+2 e-4 A-3
Retraining for laid-off workers|12 months of paid courses.|10|E+3 e+3 m+3`),
  },
  {
    id: 'foreign', name: 'Foreign Affairs', icon: '🌐', about: 'Embassies, aid, treaties and reputation.',
    programmes: P('for', `
Open 20 embassies|A voice in every region.|16|A+10 s+2
Foreign aid budget|Give 0.5% of GDP to poorer nations.|20|A+14 s+3 m-2
Host a world summit|170 leaders in our capital.|26|A+12 s+6 e+3 m+2
Cultural centres|Our food, art and language abroad.|10|A+7 s+1
Peacekeeping mission|Send 800 troops abroad.|15|A+9 d+3 s+3 m-2`),
    proposals: P('forp', `
Visa-free travel|For citizens of 40 nations.|0|A+6 e+3 S-2
Join the climate accord|Net zero by 2050.|8|V+5 A+6
Offer to mediate a war|Neutral talks in our capital.|5|A+7 s+4
Disaster relief team|Ready to fly in 24 hours.|6|A+6 m+3`),
  },
];

export interface Bill { id: string; title: string; text: string; support: number; effects: Effects }
/** support = how popular it starts inside parliament, as a swing on your seats. */
export const BILLS: Bill[] = ([
  ['Minimum wage law', 'A legal wage floor for every worker.', 4, 'm+6 e-2 s+3'],
  ['Universal healthcare act', 'Everyone insured from birth.', -4, 'H+14 m+8 t-25 s+6'],
  ['Free university act', 'No tuition fees at public universities.', -5, 'E+12 m+6 t-22 s+4'],
  ['Anti-corruption act', 'Ministers must declare all assets.', -8, 'b+8 m+5 s+6 P+10'],
  ['National service act', 'Two years of service at 18.', -3, 'd+14 m-6 b+2'],
  ['Press freedom act', 'No licence needed to publish.', -2, 'm+5 s+5 b-2'],
  ['Clean air act', 'Cut pollution 40% in ten years.', 0, 'V+12 H+4 e-2 s+3'],
  ['Housing for all act', 'Guarantee a home for every family.', -3, 'O+14 m+7 t-28 s+5'],
  ['Public order act', 'Police may restrict protests.', 2, 'S+8 m-9 b+4 s-4'],
  ['Elected president act', 'Stronger checks on your own power.', -6, 'b+10 m+6 s+8 P-10'],
  ['Digital privacy act', 'Data may not be sold without consent.', 3, 'T+3 m+3 s+2'],
  ['Retirement age act', 'Raise it from 63 to 68.', -7, 'e+6 t+20 m-8 s+1'],
] as const).map(([title, text, support, fx], i) => ({ id: `bill${i}`, title, text, support, effects: parseFx(fx) }));
