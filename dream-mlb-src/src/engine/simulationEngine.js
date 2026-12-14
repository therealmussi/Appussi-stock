// ============================================================
// MOTORE DI SIMULAZIONE (puro, nessun DOM, nessun React).
// Dipende solo dai contratti dati in src/data/*: duplicando
// teams.js/events.js per NFL/MLB/NHL, questo file resta intatto.
// ============================================================

import {
  TEAMS, teamById, SEASON_GAMES, PLAYOFF_ROUNDS, CONFERENCE,
} from '../data/teams.js';
import {
  GAME, ARCHETYPES, ROLE_SCORING, ROLE_PASS, ROLE_REB,
  DEV_OUTCOMES, DEV_TABLE, DEV_OUTCOME_OLD, DEV_TABLE_OLD,
  draftPickWeight, DRAFT_FLAVOR_TOP5, DRAFT_FLAVOR_TOP10, DRAFT_FLAVOR_REST,
  retireChance, SCORE_WEIGHTS, verdictFor, randomName,
  SEASON_EVENTS, SEASON_EVENT_TABLE, OFFSEASON_PROGRAMS,
} from '../data/events.js';

// ---------------- RNG helpers ----------------

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const rnd = (min, max) => min + Math.random() * (max - min);
const rndInt = (min, max) => Math.floor(rnd(min, max + 1));
export const chance = (p) => Math.random() < p;
const jitter = (amount) => rnd(-amount, amount);
const round1 = (v) => Math.round(v * 10) / 10;
const pickFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export function weightedPick(items) {
  const total = items.reduce((s, i) => s + i.weight, 0);
  let r = Math.random() * total;
  for (const it of items) {
    r -= it.weight;
    if (r <= 0) return it;
  }
  return items[items.length - 1];
}

// ---------------- Carriera: creazione ----------------

const DIFFICULTY_TUNING = {
  easy: { ovrShift: 2, injuryMult: 0.6 },
  normal: { ovrShift: 0, injuryMult: 1 },
  hard: { ovrShift: -2, injuryMult: 1.5 },
};

const PROGRAM_TUNING = {
  trainer: { breakout: 1.5, solid: 1.3, injury: 1.3 },
  rest: { injury: 0.4, flat: 1.4, breakout: 0.7 },
  film: { solid: 1.15 },
};

export function createCareer({ name, roleId, archetypeId, difficulty = 'normal' }) {
  const diff = DIFFICULTY_TUNING[difficulty] || DIFFICULTY_TUNING.normal;
  return {
    name: name?.trim() || randomName(),
    roleId,
    archetypeId,
    difficulty: DIFFICULTY_TUNING[difficulty] ? difficulty : 'normal',
    age: GAME.START_AGE,
    ovr: clamp(rndInt(GAME.ROOKIE_OVR_MIN, GAME.ROOKIE_OVR_MAX) + diff.ovrShift, 60, 90),
    peakOvr: 0,
    teamId: null,
    contractYears: 0,
    draftPick: null,
    minutesBoost: 0,
    offseasonProgram: null,
    jersey: rndInt(0, 99),
    retired: false,
    autoRetired: false,
    events: [],
    seasons: [],
    trophies: { ring: 0, finalsMvp: 0, mvp: 0, dpoy: 0, roy: 0, mip: 0, allStar: 0, allNBA: 0, scoringChamp: 0, allDefense: 0, allRookie: 0 },
  };
}

export function archetypeOf(career) {
  return ARCHETYPES[career.archetypeId];
}

export function careerAverages(career) {
  const seasons = career.seasons;
  if (!seasons.length) return { ppg: 0, rpg: 0, apg: 0 };
  const n = seasons.length;
  const sum = seasons.reduce(
    (acc, s) => ({ ppg: acc.ppg + s.ppg, rpg: acc.rpg + s.rpg, apg: acc.apg + s.apg }),
    { ppg: 0, rpg: 0, apg: 0 },
  );
  return { ppg: round1(sum.ppg / n), rpg: round1(sum.rpg / n), apg: round1(sum.apg / n) };
}

export function teamsWorn(career) {
  const ids = [...new Set(career.seasons.map((s) => s.teamId).filter(Boolean))];
  return ids.map(teamById);
}

// ---------------- Draft ----------------

export function draftWheel() {
  return Array.from({ length: TEAMS.length }, (_, i) => ({
    pick: i + 1,
    weight: draftPickWeight(i + 1),
  }));
}

export function resolveDraft(career, forcedPick = null) {
  const segments = draftWheel();
  const pick = forcedPick ?? weightedPick(segments).pick;

  const order = shuffle(TEAMS)
    .map((t) => ({ t, k: t.rating + jitter(4) }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.t);

  const team = order[pick - 1];
  const flavor = pick <= 5
    ? pickFrom(DRAFT_FLAVOR_TOP5)
    : pick <= 10
      ? pickFrom(DRAFT_FLAVOR_TOP10)
      : pickFrom(DRAFT_FLAVOR_REST);

  career.draftPick = pick;
  career.teamId = team.id;
  career.contractYears = GAME.ROOKIE_CONTRACT_YEARS;
  career.minutesBoost = pick <= 5 ? 7 : pick <= 10 ? 4 : pick <= 20 ? 1 : -2;

  return {
    pick,
    team,
    flavor,
    minutesBoost: career.minutesBoost,
    contractYears: career.contractYears,
  };
}

// ---------------- Step A: sviluppo ----------------

function resolveDevOutcome(row) {
  return { ...row, outcome: DEV_OUTCOMES[row.id] || DEV_OUTCOME_OLD[row.id] };
}

export function devWheel(career) {
  let table;
  if (career.age <= 23) table = DEV_TABLE.young;
  else if (career.age <= 30) table = DEV_TABLE.prime;
  else if (career.age <= 33) table = DEV_TABLE_OLD;
  else table = DEV_TABLE_OLD.map((o) => ({ ...o, weight: o.id === 'injury' ? o.weight + 8 : o.weight }));

  const diff = DIFFICULTY_TUNING[career.difficulty] || DIFFICULTY_TUNING.normal;
  const program = PROGRAM_TUNING[career.offseasonProgram] || {};
  return table
    .map((row) => ({
      ...row,
      weight: row.weight
        * (row.id === 'injury' ? diff.injuryMult : 1)
        * (program[row.id] || 1),
    }))
    .map(resolveDevOutcome);
}

export function applyOffseasonProgram(career, programId) {
  const program = OFFSEASON_PROGRAMS.find((p) => p.id === programId) || OFFSEASON_PROGRAMS[1];
  career.offseasonProgram = program.id;
  if (program.id === 'film') {
    career.minutesBoost = clamp((career.minutesBoost || 0) + 2, -4, 9);
  }
  return { id: program.id, icon: program.icon, label: program.label, tone: program.tone };
}

export function applyDevelopment(career, outcomeId) {
  const outcome = DEV_OUTCOMES[outcomeId] || DEV_OUTCOME_OLD[outcomeId];
  const [lo, hi] = outcome.delta;
  const delta = hi > lo ? rndInt(lo, hi) : lo;
  const ovr = clamp(career.ovr + delta, 55, 99);
  const applied = {
    ovr,
    delta: ovr - career.ovr,
    outcomeId,
    label: outcome.label,
    icon: outcome.icon,
    tone: outcome.tone,
    narrative: pickFrom(outcome.narratives),
  };
  career.ovr = ovr;
  career.peakOvr = Math.max(career.peakOvr, ovr);
  return applied;
}

// ---------------- Step B: stagione regolare ----------------

export function simSeason(career) {
  const team = teamById(career.teamId);
  const arch = archetypeOf(career);
  const ovr = career.ovr;

  const minutes = clamp(
    20 + (ovr - 72) * 1.5 + (career.minutesBoost || 0) + career.seasons.length * 0.6,
    12, 38,
  );

  const base = ovr - 58;
  let ppg = clamp(base * 0.25 * arch.scoring * ROLE_SCORING[career.roleId] + jitter(0.18), 0.35, 1.45);
  const rpg = round1(clamp(ppg * ROLE_REB[career.roleId] * arch.rebounding * rnd(0.85, 1.15), 0.4, 1.4));
  const apg = Math.round(clamp(ppg * ROLE_PASS[career.roleId] * arch.playmaking * rnd(0.85, 1.15) * 0.25, 0.08, 0.37) * 100) / 100;

  const events = rollSeasonEvents();
  for (const ev of events) ppg += ev.ppg;
  ppg = Math.max(0, round1(ppg));

  const teamStrength = team.rating + (ovr > 80 ? (ovr - 80) * 0.25 : 0);
  // record realistici e VARIABILI: pendenza asimmetrica -> stagioni da 100+ vittorie rare, non automatiche
  const wD = teamStrength - 82;
  const wins = clamp(Math.round(81 + (wD > 0 ? wD * 1.6 : wD * 2.0) + jitter(10)), 38, 116);
  // realta' MLB: 12 squadre in postseason (6 per league), niente play-in.
  // ~86 vittorie = taglio playoff, il miglior record di ogni league = bye alla Wild Card
  const rank = 1 + Math.max(0, Math.round((106 - wins) * 0.5));

  let mode = 'playoffs';
  let seed = null;
  if (rank <= 12) {
    seed = Math.ceil(rank / 2); // seed 1-6 per league (una squadra per league a ogni seed)
  } else {
    mode = 'out';
  }

  return {
    teamId: team.id,
    age: career.age,
    ovr,
    minutes: Math.round(minutes),
    ppg,
    rpg,
    apg,
    events,
    wins,
    losses: SEASON_GAMES - wins,
    mode,
    seed,
    awards: [],
    playoffs: null,
    ring: false,
  };
}

// ---------------- Classifica attorno alla squadra del giocatore ----------------

// Record realistici: curva rating→vittorie ancorata per sport, jitter moderato
// e deduplicazione (nessun record identico; nel NFL max 2 squadre per record,
// come nella lega reale dove 32 squadre si contendono 18 record possibili).
const STANDINGS_SHAPE = { lo: 45, hi: 107, jitterAmt: 8, maxPerRecord: 1 };

export function standingsAround(season) {
  const { lo, hi, jitterAmt, maxPerRecord } = STANDINGS_SHAPE;
  const ratings = TEAMS.map((t) => t.rating);
  const rMin = Math.min(...ratings);
  const rMax = Math.max(...ratings);
  // il record del giocatore e' prenotato: nessuna squadra fittizia puo' replicarlo
  const taken = new Map([[season.wins, maxPerRecord]]);
  const claimWins = (base) => {
    let wins = clamp(Math.round(base), 0, SEASON_GAMES);
    while ((taken.get(wins) || 0) >= maxPerRecord && wins > 0) wins -= 1;
    taken.set(wins, (taken.get(wins) || 0) + 1);
    return wins;
  };
  const rows = TEAMS
    .slice()
    .sort((a, b) => b.rating - a.rating)
    .map((t) => {
      if (t.id === season.teamId) {
        return { teamId: t.id, wins: season.wins, losses: SEASON_GAMES - season.wins, isPlayer: true };
      }
      const base = lo + ((t.rating - rMin) / (rMax - rMin)) * (hi - lo) + jitter(jitterAmt);
      const wins = claimWins(base);
      return { teamId: t.id, wins, losses: SEASON_GAMES - wins, isPlayer: false };
    })
    .sort((a, b) => b.wins - a.wins)
    .map((r, i) => ({ ...r, pos: i + 1 }));

  const player = rows.find((r) => r.isPlayer);
  const top = rows.slice(0, 5);
  if (!top.some((r) => r.isPlayer)) top.push(player);
  return { playerPos: player.pos, rows: top };
}

// ---------------- Play-In ----------------

export function simPlayIn(season, career) {
  const p = clamp((season.seed <= 8 ? 0.62 : 0.32) + (career.ovr - 84) * 0.02, 0.12, 0.88);
  const qualified = chance(p);
  if (qualified) season.seed = season.seed === 9 ? 7 : 8; // rank 9 -> seed 7, rank 10 -> seed 8
  season.mode = qualified ? 'playoffs' : 'playin';
  return qualified;
}

// ---------------- Premi ----------------

export function simAwards(season, career, devDelta = 0) {
  const arch = archetypeOf(career);
  const awards = [];
  const isRookie = career.seasons.length === 0;

  if (isRookie && season.ppg >= 0.7) {
    const pickBoost = career.draftPick <= 3 ? 0.14 : career.draftPick <= 5 ? 0.09 : career.draftPick <= 10 ? 0.03 : career.draftPick >= 20 ? -0.08 : 0;
    const p = clamp((season.ppg - 0.58) * 0.25 + pickBoost + (season.seed <= 3 ? 0.05 : 0), 0.06, 0.88);
    if (chance(p)) awards.push('roy');
  }

  if (!isRookie && devDelta >= 4 && season.ppg >= 0.7 && chance(0.4)) {
    awards.push('mip');
  }

  if (season.ppg >= 0.75) {
    const p = clamp((season.ppg - 0.7) * 0.25 + (career.ovr - 82) * 0.02, 0, 0.95);
    if (chance(p)) awards.push('allStar');
  }

  if (season.ppg >= 1.0 && career.ovr >= 85) {
    if (chance(season.ppg >= 1.2 ? 0.85 : 0.6)) awards.push('allNBA');
  } else if (season.ppg >= 0.9 && career.ovr >= 89 && chance(0.35)) {
    awards.push('allNBA');
  }

  const defensiveProfile = arch.defense >= 1.2 || career.roleId === 'C';
  if (defensiveProfile && career.ovr >= 86 && season.ppg >= 0.35 && chance(0.33)) {
    awards.push('dpoy');
  }

  if (isRookie && season.ppg >= 0.55) {
    const p = clamp((season.ppg - 0.47) * 0.3, 0.15, 0.8);
    if (chance(p)) awards.push('allRookie');
  }

  if (season.ppg >= 1.15) {
    if (chance(clamp((season.ppg - 1.1) * 1.2, 0.15, 0.8))) awards.push('scoringChamp');
  }

  if (defensiveProfile && career.ovr >= 84 && chance(0.3)) {
    awards.push('allDefense');
  }

  if (season.ppg >= 1.1 && season.wins >= 85 && career.ovr >= 89) {
    const p = clamp((season.ppg - 1.05) * 0.25 + (season.wins - 85) * 0.02 + (career.ovr - 89) * 0.03, 0.08, 0.62);
    if (chance(p)) awards.push('mvp');
  }

  season.awards = awards;
  return awards;
}

// ---------------- Playoff ----------------

function playerBoost(career) {
  return career.ovr > 82 ? (career.ovr - 82) * 0.3 : 0;
}

function seriesWinChance(myStr, oppStr) {
  return clamp(0.5 + (myStr - oppStr) * 0.032, 0.16, 0.84);
}

function simSeries(p, need = 4, stopAtSeven = false) {
  let mine = 0;
  let theirs = 0;
  while (mine < need && theirs < need) {
    if (stopAtSeven && mine === need - 1 && theirs === need - 1) break;
    if (chance(p)) mine += 1; else theirs += 1;
  }
  return { mine, theirs, wentSeven: mine === need - 1 && theirs === need - 1 };
}

function playoffOpponent(str, excludeIds, pool = TEAMS) {
  const candidates = pool.filter((t) => !excludeIds.has(t.id));
  const ranked = candidates
    .map((t) => ({ t, dist: Math.abs(t.rating - str + jitter(2)) }))
    .sort((a, b) => a.dist - b.dist);
  return pickFrom(ranked.slice(0, 4)).t;
}

const leagueOf = (teamId) => Object.keys(CONFERENCE).find((lg) => CONFERENCE[lg].includes(teamId));

export function simPlayoffs(season, career) {
  if (season.mode === 'out') {
    season.playoffs = { result: 'out', rounds: [] };
    return { season, pending: false };
  }

  const team = teamById(season.teamId);
  const myStr = team.rating - (season.seed - 1) * 1.4 + playerBoost(career);
  const myLeague = leagueOf(season.teamId);
  const otherLeague = Object.keys(CONFERENCE).find((lg) => lg !== myLeague);
  const rounds = [];
  const seen = new Set([season.teamId]);

  // realta' MLB: le top 2 di ogni league saltano la Wild Card Series (bye);
  // WC al meglio delle 3 (3v6, 4v5), DS al meglio delle 5, LCS e WS al meglio delle 7.
  const NEEDS = [2, 3, 4, 4];
  const hasBye = season.seed <= 2;
  const startIdx = hasBye ? 1 : 0;
  const withBye = (rs) => (hasBye ? [{ name: PLAYOFF_ROUNDS[0], bye: true, mine: 0, theirs: 0 }, ...rs] : rs);

  for (let idx = startIdx; idx < PLAYOFF_ROUNDS.length; idx += 1) {
    const name = PLAYOFF_ROUNDS[idx];
    const isFinals = idx === PLAYOFF_ROUNDS.length - 1;
    const need = NEEDS[idx];
    // primo turno giocato: accoppiamenti reali (i bye pescano le vincitrici della Wild Card)
    let oppSeed;
    if (isFinals) oppSeed = rndInt(1, 4);
    else if (idx === startIdx) oppSeed = hasBye ? (season.seed === 1 ? rndInt(3, 5) : rndInt(4, 6)) : 9 - season.seed;
    else if (idx === startIdx + 1) oppSeed = rndInt(1, 6);
    else oppSeed = rndInt(1, 5);
    // la forza del seed s corrisponde alla s-esima squadra piu' forte della league di riferimento
    const confKey = isFinals ? otherLeague : myLeague;
    const confRanking = CONFERENCE[confKey].map(teamById).sort((a, b) => b.rating - a.rating);
    const oppStr = clamp(confRanking[oppSeed - 1].rating + jitter(2.5), 62, 97);
    const pool = CONFERENCE[confKey].map(teamById);
    const opp = playoffOpponent(oppStr, seen, pool);
    seen.add(opp.id);
    const winChance = seriesWinChance(myStr, oppStr);
    const res = simSeries(winChance, need, isFinals);

    if (isFinals && res.wentSeven) {
      rounds.push({ name, oppSeed, oppTeamId: opp.id, mine: 3, theirs: 3, chance: winChance });
      return {
        season,
        pending: true,
        pendingState: { rounds: withBye(rounds), chance: winChance, oppSeed },
      };
    }

    rounds.push({ name, oppSeed, oppTeamId: opp.id, mine: res.mine, theirs: res.theirs, chance: winChance });
    if (res.theirs === need) {
      season.playoffs = { result: name, rounds: withBye(rounds) };
      return { season, pending: false };
    }
  }

  season.ring = true;
  season.playoffs = { result: 'champion', rounds: withBye(rounds) };
  if (chance(finalsMvpChance(season, career))) season.awards.push('finalsMvp');
  return { season, pending: false };
}

function finalsMvpChance(season, career) {
  return clamp(0.3 + (season.ppg - 0.85) * 0.3 + (career.ovr - 88) * 0.04, 0.2, 0.8);
}

// Risolve la Gara 7 delle Finals decisa dal giocatore con la ruota.
export function resolveGame7(season, career, pendingState, win) {
  const rounds = pendingState.rounds.map((r, i) => (
    i === pendingState.rounds.length - 1
      ? { ...r, mine: win ? 4 : 3, theirs: win ? 3 : 4 }
      : r
  ));

  if (win) {
    season.ring = true;
    season.playoffs = { result: 'champion', rounds };
    if (chance(clamp(finalsMvpChance(season, career) + 0.15, 0.2, 0.8))) {
      season.awards.push('finalsMvp');
    }
  } else {
    season.playoffs = { result: PLAYOFF_ROUNDS[PLAYOFF_ROUNDS.length - 1], rounds };
  }
  return season;
}

// ---------------- Free Agency ----------------

export function faWheel(career) {
  const pool = shuffle(TEAMS.filter((t) => t.id !== career.teamId));

  const offers = pool.slice(0, 4).map((t) => ({
    stay: false,
    team: t,
    years: rndInt(2, 4),
    role: t.rating >= 87 ? 'Everyday spot on a contender' : t.rating >= 81 ? 'Key bat in the order' : t.rating >= 76 ? 'Featured role' : 'Cornerstone of the rebuild',
  }));

  return [...offers, {
    stay: true,
    team: teamById(career.teamId),
    years: rndInt(3, 5),
    role: 'The locker you already own',
  }];
}

export function acceptOffer(career, offer) {
  const changedTeam = !offer.stay && offer.team.id !== career.teamId;
  career.teamId = offer.team.id;
  career.contractYears = offer.years;
  career.minutesBoost = offer.stay
    ? clamp(career.minutesBoost, -2, 7)
    : offer.team.rating >= 85 ? 0 : 5;
  return { changedTeam, years: offer.years, team: offer.team };
}

// ---------------- Ritiro e riepilogo ----------------

export function checkAutoRetirement(career) {
  if (career.retired) return true;
  if (career.age >= GAME.RETIRE_AGE_MAX) return true;
  return chance(retireChance(career.age, career.ovr));
}

export function careerSummary(career) {
  const t = career.trophies;
  const totalWins = career.seasons.reduce((s, x) => s + x.wins, 0);

  let score = 0;
  score += t.ring * SCORE_WEIGHTS.ring;
  score += t.finalsMvp * SCORE_WEIGHTS.finalsMvp;
  score += t.mvp * SCORE_WEIGHTS.mvp;
  score += t.dpoy * SCORE_WEIGHTS.dpoy;
  score += t.roy * SCORE_WEIGHTS.roy;
  score += t.mip * SCORE_WEIGHTS.mip;
  score += t.allNBA * SCORE_WEIGHTS.allNBA;
  score += t.allStar * SCORE_WEIGHTS.allStar;
  score += totalWins * SCORE_WEIGHTS.wins;
  score += Math.max(0, career.peakOvr - 70) * SCORE_WEIGHTS.peakOvr;
  score += career.seasons.length * SCORE_WEIGHTS.longevity;
  score = Math.round(score);

  let pts = 0, reb = 0, ast = 0;
  for (const s of career.seasons) {
    pts += s.ppg * SEASON_GAMES;
    reb += s.rpg * SEASON_GAMES;
    ast += s.apg * SEASON_GAMES;
  }

  const milestones = [];
  const add = (cond, label) => { if (cond) milestones.push(label); };
  add(pts >= 3000, '3,000-hit club 🥇');
  add(pts >= 2000, '2,000 career hits 🏋️');
  add(reb >= 2000, '2,000 career RBI 🎯');
  add(ast >= 600, '600 career stolen bases 🧠');
  add(t.ring >= 5, 'Dynasty: 5 World Series 🏆');
  add(t.mvp >= 2, 'Multi-MVP winner 🐐');
  add(career.seasons.length >= 20, '20 seasons of service 🦴');

  return {
    years: career.seasons.length,
    teams: teamsWorn(career),
    peakOvr: career.peakOvr || career.ovr,
    averages: careerAverages(career),
    totals: { pts: Math.round(pts), reb: Math.round(reb), ast: Math.round(ast) },
    milestones,
    totalWins,
    trophies: t,
    careerScore: score,
    verdict: verdictFor(score),
  };
}

// ---------------- Bookkeeping ----------------

export function commitTrophies(career, awards) {
  for (const a of awards) {
    if (a in career.trophies) career.trophies[a] += 1;
  }
}

export function commitSeason(career, season) {
  career.seasons.push(season);
  career.peakOvr = Math.max(career.peakOvr, season.ovr);
  // il contatore titoli e' derivato dalle stagioni: idempotente e auto-riparante per i salvataggi vecchi
  career.trophies.ring = career.seasons.filter((s) => s.ring).length;
}

// ---------------- Eventi salienti della stagione regolare ----------------

function rollSeasonEvents() {
  const events = [];
  const roll = () => {
    const chosen = weightedPick(SEASON_EVENT_TABLE);
    const meta = SEASON_EVENTS[chosen.id];
    return { type: chosen.id, ...meta, text: pickFrom(meta.texts) };
  };

  const first = roll();
  events.push(first);
  if (first.ppg !== 0 && chance(0.35)) events.push(roll());

  return events.map((ev, i) => ({
    id: `${ev.type}_${i}`,
    type: ev.type,
    icon: ev.icon,
    label: ev.label,
    tone: ev.tone,
    ppg: ev.ppg,
    text: ev.text,
  }));
}

// ---------------- Profilo attributi (solo presentazione) ----------------

export function playerAttributes(career) {
  const arch = archetypeOf(career);
  const role = career.roleId;
  const top = (x) => Math.round(clamp(x, 40, 99));
  return {
    scoring: top(career.ovr - 5 + (arch.scoring - 0.95) * 35 ),
    playmaking: top(career.ovr - 5 + (arch.playmaking - 1) * 40 + (role === 'OF' ? 6 : 0)),
    defense: top(career.ovr - 5 + (arch.defense - 1) * 40 + (role === 'D' ? 5 : 0)),
    rebounding: top(career.ovr - 5 + (arch.rebounding - 1) * 40 + (role === 'DH' || role === 'IF' ? 5 : 0)),
  };
}
