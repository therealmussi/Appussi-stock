// ============================================================
// DREAMCYCLO — motore di simulazione (puro, nessun DOM)
// Un grande giro tappa per tappa: GC, maglie, tappe vinte.
// ============================================================

import { RACES, TEAMS, teamById, GC_RIVALS, SPRINT_RIVALS } from '../data/races.js';
import { clamp, rnd, jitter, chance, rndInt } from './rng.js';

const EVENT_TEXTS = {
  attack: [
    'Tentativo nella discesa: il gruppo non ti lascia partire.',
    'Ti sposti a destra, acceleri: due ti seguono, il gruppo si spacca.',
    'Attacco lungo da lontano: pancia e gambe, i rivali ti guardano.',
  ],
  sprint: [
    'Ultimo chilometro: la cinghia della tua squadra si allunga.',
    'Spinta finale tra i coni: manovra pulita, volo perfetto.',
    'Lateralità al vento: tagli la strada al momento giusto.',
  ],
  crono: [
    'Aereo da cronometro: ritmo martellante gara tutta.',
    'Curve prese alla perfezione, il cronometro ti premia.',
  ],
  suffer: [
    'Giornata di sofferenza: chiudi il distacco nel ruolo di gregario.',
    'Il vento laterale spacca il gruppo: sei nel pezzo giusto.',
    'Doppio turno di montagne: gambe in ferro fino in cima.',
  ],
};

export function createCareer({ name, specialty, teamId }) {
  const base = { climber: { montagna: 88, sprint: 45, crono: 70 }, sprinter: { montagna: 45, sprint: 92, crono: 72 }, tuttofare: { montagna: 78, sprint: 74, crono: 76 }, cronoman: { montagna: 65, sprint: 50, crono: 93 } }[specialty];
  return {
    v: 1,
    name: name || 'Il ciclista',
    specialty,
    teamId,
    age: rndInt(20, 24),
    attrs: {
      montagna: clamp(base.montagna + rndInt(-3, 3), 30, 98),
      sprint: clamp(base.sprint + rndInt(-3, 3), 30, 98),
      crono: clamp(base.crono + rndInt(-3, 3), 30, 98),
    },
    seasons: [], // una stagione = un grande giro completato
    trophies: { gcWins: 0, podiums: 0, stageWins: 0, leaderJerseys: 0, pointsJerseys: 0, komJerseys: 0, youngJerseys: 0, raceDays: 0 },
    retired: false,
  };
}

// ---------------- Avversari ----------------

export function buildRivals(career, raceId) {
  // GC: gli scalatori/ cronomen reali; i velocisti per le tappe in pianura
  const gc = GC_RIVALS.filter((r) => r.montagna >= 84).slice(0, 10).map((r) => ({
    name: r.name, teamId: r.teamId, isRivalGC: true,
    montagna: r.montagna, cron: r.cron, sprint: r.sprint,
    gcTime: 0, points: 0, kom: 0,
  }));
  const sprinters = SPRINT_RIVALS.map((r) => ({
    name: r.name, teamId: r.teamId, isSprinter: true,
    montagna: rndInt(30, 55), cron: rndInt(60, 75), sprint: r.sprint,
    gcTime: 0, points: 0, kom: 0,
  }));
  return { gc, sprinters };
}

// ---------------- Tappa ----------------

// tactic: 'risparmia' | 'segue' | 'attacca' | 'sprinta' | 'crono'
export function simStage(career, raceState, tactic) {
  const race = RACES[raceState.raceId];
  const stage = race.stages[raceState.stageIdx];
  const isGC = ['climber', 'tuttofare', 'cronoman'].includes(career.specialty);
  const attrs = career.attrs;
  let myTime = 0; // secondi rispetto al vincitore
  let stagePos = null; let stageWin = false; let gainedJersey = null;
  const events = [];

  const rivals = raceState.rivals;
  const all = rivals.gc.concat(rivals.sprinters);
  const performance = (r) => {
    // profilo tappa -> attributi che contano
    if (stage.type === 'montagna') return r.montagna * 0.85 + r.cron * 0.15 + jitter(4);
    if (stage.type === 'crono') return r.cron * 0.85 + r.montagna * 0.1 + jitter(4);
    if (stage.type === 'piana') return r.sprint * 0.7 + r.montagna * 0.15 + jitter(5);
    return r.montagna * 0.55 + r.sprint * 0.25 + jitter(6); // collina
  };

  // performance del giocatore modificata dalla tattica
  // (chiave 'cron' per combaciare con performance(), che legge r.cron)
  const me = { montagna: attrs.montagna, cron: attrs.crono, sprint: attrs.sprint };
  // oggetto pilota PERSISTENTE nel raceState: il tempo GC si accumula tra le tappe
  if (!raceState.myRider) {
    raceState.myRider = { name: career.name, teamId: career.teamId, isPlayer: true, gcTime: 0, points: 0, kom: 0 };
  }
  // FATICA: si accumula tappa dopo tappa e pesa sulle gambe. Attaccare costa caro,
  // risparmiare fa recuperare: spammare l'attacco non e' piu' una strategia vincente.
  if (raceState.fatigue == null) raceState.fatigue = 0;
  if (!raceState.rivalFatigue) raceState.rivalFatigue = {};
  const preFatigue = Math.min(100, raceState.fatigue);
  const fatiguePenalty = (f, max = 22) => Math.pow(f / 100, 1.6) * max;
  const stageCost = stage.type === 'montagna' ? 8 : stage.type === 'crono' ? 6 : stage.type === 'piana' ? 3 : 5;

  let myPerf = performance(me) - fatiguePenalty(preFatigue);
  if (tactic === 'attacca') {
    // la fuga rende meno se sei gia' stanco: attaccare a gambe sprecate fallisce
    myPerf += rnd(4, 14) * (1 - preFatigue / 140);
    if (stage.type === 'montagna' || stage.type === 'collina') events.push(pick(EVENT_TEXTS.attack));
  } else if (tactic === 'sprinta' && stage.type === 'piana') {
    myPerf += rnd(2, 10);
    events.push(pick(EVENT_TEXTS.sprint));
  } else if (tactic === 'crono' && stage.type === 'crono') {
    myPerf += rnd(3, 9);
    events.push(pick(EVENT_TEXTS.crono));
  } else if (tactic === 'risparmia') {
    myPerf -= rnd(0, 4);
  }
  if (tactic === 'sprinta' && stage.type !== 'piana') myPerf -= rnd(2, 6);
  if (tactic === 'attacca' && (stage.type === 'piana')) myPerf -= rnd(6, 16); // fuga zoppa in pianura

  // anche i rivali faticano: chi attacca sempre si brucia, e sulle salite qualcuno va in crisi
  const board = all
    .map((r) => {
      const rf = Math.min(100, raceState.rivalFatigue[r.name] ?? 0);
      let s = performance(r) - fatiguePenalty(rf, 18);
      if ((stage.type === 'montagna' || stage.type === 'collina') && chance(0.07 + rf * 0.001)) s -= rnd(8, 22); // giornata nera
      return { r, s };
    })
    .concat([{ r: raceState.myRider, s: myPerf }])
    .sort((a, b) => b.s - a.s);
  const myIdx = board.findIndex((x) => x.r.isPlayer);
  stagePos = myIdx + 1;
  stageWin = stagePos === 1;

  // tempi: gap in base al profilo (in pianura il gruppo si stringe)
  const spread = stage.type === 'piana' ? 1 : stage.type === 'collina' ? 8 : stage.type === 'crono' ? 2.2 : 14;
  board.forEach((x, i) => {
    const gap = Math.round(Math.max(0, (board[0].s - x.s)) * spread / 6);
    if (x.r.isPlayer) myTime = gap;
    if (i < 12 && stage.type === 'piana') x.r.points += (12 - i); // punti & sprint
    if (i < 8 && (stage.type === 'montagna')) x.r.kom += (8 - i) * 2;
    x.r.gcTime += gap;
  });

  // aggiorna la fatica per la prossima tappa (l'eta' pesa, risparmiare fa recuperare)
  let myCost = stageCost;
  if (tactic === 'attacca') myCost += 12;
  else if (tactic === 'sprinta') myCost += 5;
  else if (tactic === 'crono') myCost += 2;
  else if (tactic === 'risparmia') myCost -= 8;
  myCost += Math.max(0, career.age - 29) * 0.8;
  raceState.fatigue = clamp(preFatigue + myCost, 0, 100);
  for (const r of all) {
    const rf = Math.min(100, raceState.rivalFatigue[r.name] ?? 0);
    raceState.rivalFatigue[r.name] = clamp(rf + stageCost * (r.isSprinter ? 0.45 : 0.55), 0, 100);
  }

  // bonus maglia a punti per il giocatore in pianura
  if (stage.type === 'piana' && stagePos <= 12) raceState.myPoints += (13 - stagePos);
  if (stage.type === 'montagna' && stagePos <= 8) raceState.myKom += (9 - stagePos) * 2;

  // aggiorna GC
  raceState.gcTable = board.map((x) => x.r).map((r) => ({ name: r.name, teamId: r.teamId, gcTime: r.gcTime, isPlayer: !!r.isPlayer }));
  const gcSorted = raceState.gcTable.slice().sort((a, b) => a.gcTime - b.gcTime);
  raceState.leader = gcSorted[0].name;
  raceState.leaderIsPlayer = gcSorted[0].isPlayer;

  // maglia giovani (sotto i 25): il giocatore parte giovane, rivali giovani reali
  const youngLeader = gcSorted.find((r) => r.isPlayer || isYoung(r.name));
  raceState.youngLeader = youngLeader ? youngLeader.name : null;

  raceState.stageIdx += 1;
  raceState.myGcTime = (raceState.gcTable.find((r) => r.isPlayer) || {}).gcTime ?? 0;
  raceState.results = board.slice(0, 8).map((x) => ({ name: x.r.name, teamId: x.r.teamId, isPlayer: !!x.r.isPlayer }));

  const result = {
    stage, stagePos, stageWin, myTime, events,
    myPoints: raceState.myPoints, myKom: raceState.myKom,
    leader: raceState.leader, leaderIsPlayer: raceState.leaderIsPlayer,
    gcTop: gcSorted.slice(0, 8),
    myGcRank: gcSorted.findIndex((r) => r.isPlayer) + 1,
    results: raceState.results,
    finished: raceState.stageIdx >= race.stages.length,
  };
  return result;
}

function isYoung(name) {
  return ['Juan Ayuso'].includes(name); // giovani reali (il giocatore è sempre giovane)
}

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ---------------- Fine giro ----------------

export function finishRace(career, raceState) {
  const race = RACES[raceState.raceId];
  const gcSorted = raceState.gcTable.slice().sort((a, b) => a.gcTime - b.gcTime);
  const myGcPos = gcSorted.findIndex((r) => r.isPlayer) + 1;
  const season = {
    v: 1,
    raceId: raceState.raceId,
    raceName: race.name,
    age: career.age,
    gcPos: myGcPos,
    gcWinner: gcSorted[0].name,
    stageWins: raceState.stageWins || 0,
    daysInYellow: raceState.daysInLeader || 0,
    myPoints: raceState.myPoints,
    myKom: raceState.myKom,
    finalGc: gcSorted.slice(0, 10),
  };
  // trofei derivati dalle stagioni (auto-riparante)
  career.seasons.push(season);
  career.trophies.raceDays = career.seasons.reduce((s, x) => s + 21, 0);
  career.trophies.stageWins = career.seasons.reduce((s, x) => s + x.stageWins, 0);
  career.trophies.gcWins = career.seasons.filter((s) => s.gcPos === 1).length;
  career.trophies.podiums = career.seasons.filter((s) => s.gcPos <= 3).length;
  career.trophies.leaderJerseys = career.seasons.reduce((s, x) => s + x.daysInYellow, 0);
  return season;
}

export function applyOffseason(career, programId) {
  let delta = 0;
  if (career.age <= 25) delta = rndInt(0, 3);
  else if (career.age <= 30) delta = rndInt(0, 1);
  else delta = -rndInt(1, 3);
  if (programId === 'montagna') delta += career.attrs.montagna < 95 ? 1 : 0;
  if (programId === 'sprint') delta += career.attrs.sprint < 95 ? 1 : 0;
  if (programId === 'riposo' && career.age >= 31) delta += 1;
  career.attrs.montagna = clamp(career.attrs.montagna + delta, 30, 98);
  career.attrs.crono = clamp(career.attrs.crono + Math.round(delta / 2), 30, 98);
  career.attrs.sprint = clamp(career.attrs.sprint + (programId === 'sprint' ? 1 : Math.round(delta / 3)), 30, 98);
  career.age += 1;
  return { delta };
}

export function checkAutoRetirement(career) {
  if (career.age >= 38) return true;
  if (career.age >= 33 && career.attrs.montagna < 80) return true;
  return false;
}

export function careerSummary(career) {
  const seasons = career.seasons;
  const bestPos = Math.min(...seasons.map((s) => s.gcPos), 99);
  return {
    years: seasons.length,
    trophies: career.trophies,
    bestPos,
    score: Math.min(1000, Math.round(
      career.trophies.gcWins * 160 + career.trophies.podiums * 70
      + career.trophies.stageWins * 14 + career.trophies.leaderJerseys * 8
      + career.trophies.raceDays * 1.2 + seasons.length * 10,
    )),
  };
}

export function careerVerdict(trophies, years, bestPos) {
  if (trophies.gcWins >= 5) return { title: 'Leggenda del Pedalare', tone: 'emerald', icon: '👑', text: 'Merckx, Hinault, Indurain: la tua firma è incisa sulla storia dei grandi giri.' };
  if (trophies.gcWins >= 1) return { title: 'Campione dei Grandi Giri', tone: 'emerald', icon: '🏆', text: 'Hai vinto un grande giro: tre settimane di sofferenza trasformate in eternità.' };
  if (trophies.stageWins >= 12) return { title: 'Bandito delle Fughe', tone: 'sky', icon: '🚴', text: 'Tappe vinte da lontano, maglie indossate, attacchi infiniti: il pubblico ti adora.' };
  if (trophies.podiums >= 2) return { title: 'Sfidante Perenne', tone: 'amber', icon: '🥂', text: 'Sul podio dei grandi giri più volte: sempre a un soffio dal numero uno.' };
  if (years >= 6) return { title: 'Gregario d\u2019Oro', tone: 'slate', icon: '💪', text: 'Anni di lavoro silenzioso per i capitani: il ciclismo si costruisce anche così.' };
  return { title: 'Il Sogno delle Salite', tone: 'slate', icon: '⛰️', text: 'Hai attraversato l\u2019Europa in tre settimane di dolore e gloria. Pochi possono dirlo.' };
}
