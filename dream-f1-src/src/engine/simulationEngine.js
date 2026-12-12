// ============================================================
// DREAM F1 — motore di simulazione (puro, nessun DOM, nessun React)
// Percorso: F3 -> F2 -> F1. Età di partenza, sedili e promozioni
// dipendono da talento, denaro e reputazione.
// ============================================================

import {
  SERIES, SERIES_ORDER, TEAMS_BY_SERIES, teamById, CALENDARS, seatPrice, f1Salary,
} from '../data/teams.js';
import { rollSeasonEvents } from '../data/events.js';
import { clamp, rnd, jitter, chance, rndInt, round1, shuffle } from './rng.js';

// ---------------- Nomi avversari DETERMINISTICI ----------------
// Roster fisso: gli stessi piloti compaiono nelle stesse squadre in OGNI carriera
// e restano gli stessi di stagione in stagione (niente nomi casuali che cambiano).
const ROSTER = [
  'Luca Rinaldi', 'Mateo Okafor', 'Kai Lindqvist', 'Noah Meier', 'Arjun Kovács',
  'Yuki Tanaka', 'Leon Moreau', 'Max Whitmore', 'Ollie Sørensen', 'Nico Almeida',
  'Jack Berger', 'Seb Costa', 'Dan Van Dijk', 'Ryo Rossi', 'Finn Novak',
  'Alessio Fischer', 'Tom Marsh', 'Enzo Klein', 'Victor Dubois', 'Idris Ferraro',
  'Bruno Hauger', 'Alex Silva', 'Dino Bauer', 'Paul Visser', 'Oscar Kowalski',
  'Felix Marín', 'Theo Petrov', 'Milo Nasser', 'Ravi Weiss', 'Sacha Colapinto',
  'Elio Marchetti', 'Jules Badoer', 'Cem Yildiz', 'Anders Holm', 'Diego Salazar',
  'Nikolai Ivanov', 'Tomas Vasquez', 'Emile Girard', 'Rupert Cane', 'Hiro Nakamura',
  'Bastian Krüger', 'Iker Muniain', 'Caleb Wright', 'Otto Virtanen', 'Gino Palazzi',
];

// Assegnazione stabile: stessa serie + stessa squadra + stesso sedile = stesso nome,
// identico in ogni carriera e ad ogni stagione.
export function rivalName(series, teamId, seat, taken) {
  const teams = TEAMS_BY_SERIES[series];
  const ti = Math.max(0, teams.findIndex((t) => t.id === teamId));
  let idx = (ti * 3 + seat * 7 + SERIES_ORDER.indexOf(series) * 19) % ROSTER.length;
  for (let k = 0; k < ROSTER.length; k += 1) {
    const n = ROSTER[(idx + k) % ROSTER.length];
    if (!taken.has(n)) { taken.add(n); return n; }
  }
  return `${ROSTER[idx]} Jr.`;
}

// ---------------- Carriera ----------------

export function createCareer({ name, talent, budget }) {
  // Quanto giovane inizi dipende da quanto sei forte e quanto sei ricco
  const age = clamp(21 - talent - (budget >= 4 ? 1 : 0), 16, 19);
  const skill = clamp(Math.round(52 + talent * 7 + rnd(0, 6)), 50, 96); // talento puro
  const money = round1([1.2, 2.2, 3.5, 5, 7][budget - 1] + rnd(0, 0.4)); // €M
  return {
    v: 1,
    name,
    age,
    talent,
    budget,
    skill,
    money, // €M disponibili
    reputation: 0, // 0-100
    series: 'F3', // tutti partono dalla F3: si sale con i risultati
    teamId: null,
    seasons: [], // risultati stagione per stagione
    trophies: { f3Title: 0, f2Title: 0, f1Title: 0, wins: 0, podiums: 0, poles: 0, races: 0, dnfs: 0 },
    retired: false,
  };
}

// ---------------- Sedili ----------------

// La squadra attuale ti rinnova se la stagione e' stata dignitosa:
// in F1 quasi sempre (basta non essere ultimo di continuo), nelle minori basta il top 10.
export function renewsContract(career) {
  if (!career.teamId) return false;
  const last = career.seasons[career.seasons.length - 1];
  if (!last || last.teamId !== career.teamId) return false;
  if (career.series === 'F1') return last.playerPos <= 16 || last.podiums >= 1 || last.wins >= 1;
  return last.playerPos <= 10;
}

// Offerte di sedile: dipendono da skill, reputazione e denaro disponibile.
// Il rinnovo con la squadra attuale (quando meritato) arriva per primo.
export function seatOffers(career) {
  const { series, skill, money, reputation } = career;
  const offers = [];
  if (renewsContract(career)) {
    const t = teamById(series, career.teamId);
    offers.push({
      teamId: t.id,
      price: 0,
      salary: series === 'F1' ? f1Salary(t) : 0,
      kind: series === 'F1' ? 'f1' : 'seat',
      renew: true,
    });
  }
  const pool = shuffle(TEAMS_BY_SERIES[series]);
  for (const t of pool) {
    if (offers.some((o) => o.renew && o.teamId === t.id)) continue; // il rinnovo e' gia' in cima
    const price = seatPrice(series, t);
    if (series !== 'F1') {
      const deserving = skill >= t.rating + (t.rating >= 74 ? 6 : 2); // academies ti vogliono se bravo
      const richEnough = money >= price;
      if (richEnough || deserving) {
        offers.push({ teamId: t.id, price: deserving && money < price ? round1(price * 0.4) : price, kind: 'seat' });
      }
    } else {
      // F1: requisiti di reputazione; i top team pretendono titoli o fama enorme
      const need = t.rating >= 89 ? 70 : t.rating >= 82 ? 40 : 15;
      const talentGate = skill >= t.rating - 12;
      if (reputation >= need && talentGate) {
        offers.push({ teamId: t.id, price: 0, salary: f1Salary(t), kind: 'f1' });
      }
    }
  }
  // Sempre almeno un sedile economico disponibile
  if (!offers.length) {
    const cheapest = TEAMS_BY_SERIES[series].slice().sort((a, b) => a.rating - b.rating)[0];
    offers.push({ teamId: cheapest.id, price: Math.min(seatPrice(series, cheapest), money), kind: 'seat' });
  }
  return offers.slice(0, 6);
}

export function acceptOffer(career, offer) {
  const team = teamById(career.series, offer.teamId);
  if (!team) return career;
  if (offer.kind === 'f1') {
    career.money = round1(career.money + (offer.salary || 0));
  } else {
    career.money = round1(career.money - (offer.price || 0));
  }
  career.teamId = offer.teamId;
  return career;
}

// ---------------- Stagione ----------------

// Genera i 19+ avversari della griglia (compagno di squadra + resto del campo)
function buildGrid(career) {
  const teams = TEAMS_BY_SERIES[career.series];
  const used = new Set([career.name]);
  const rivals = [];
  for (const t of teams) {
    const count = career.series === 'F1' ? 2 : 2;
    for (let i = 0; i < count; i += 1) {
      if (t.id === career.teamId) continue; // il compagno lo aggiungiamo dopo
      rivals.push({
        name: rivalName(career.series, t.id, i, used),
        teamId: t.id,
        skill: clamp(Math.round(t.rating - 3 + jitter(6) + (i === 0 ? 2 : -2)), 40, 97),
      });
    }
  }
  const myTeam = teamById(career.series, career.teamId);
  rivals.push({
    name: rivalName(career.series, myTeam.id, 1, used),
    teamId: myTeam.id,
    skill: clamp(Math.round(myTeam.rating - 2 + jitter(6)), 40, 97),
    teammate: true,
  });
  return rivals;
}

// l'affidabilita' dipende dalla vettura: le scuderie deboli rompono piu' spesso (piu' DNF = piu' variabilita')
const dnfChance = (series, carRating) => (series === 'F3' ? 0.09 : series === 'F2' ? 0.08 : 0.06) + Math.max(0, (series === 'F1' ? 88 : 82) - carRating) * 0.004;

export function simSeason(career) {
  const series = SERIES[career.series];
  const calendar = CALENDARS[career.series];
  const myTeam = teamById(career.series, career.teamId);
  const grid = buildGrid(career);
  const results = []; // risultato del giocatore gara per gara
  const pointsTable = new Map(); // name -> points
  const addPts = (name, p) => pointsTable.set(name, (pointsTable.get(name) || 0) + p);
  const standingsDrivers = [{ name: career.name, teamId: career.teamId, isPlayer: true, skill: career.skill }, ...grid];

  let poles = 0; let wins = 0; let podiums = 0; let dnfs = 0; let best = 99; let worst = 0; let quals = [];

  // Pesi realistici: in F1 la vettura conta molto piu' del pilota (circa 2/3 della prestazione);
  // in F3 e F2 le monoposto sono identiche per tutti, quindi a dominare e' la skill del pilota.
  const isF1 = career.series === 'F1';
  const W = isF1 ? { skill: 0.32, car: 0.62 } : { skill: 0.68, car: 0.26 };
  const FORM_JIT = isF1 ? 3.2 : 4.2;

  // Variabile stagionale: sviluppo vettura gara dopo gara (random walk, alcune team salgono altre calano)
  const carForm = new Map(TEAMS_BY_SERIES[career.series].map((t) => [t.id, 0]));

  for (let r = 0; r < series.rounds; r += 1) {
    // sviluppo in-season: ogni scuderia evolve un po' a ogni gara
    for (const t of TEAMS_BY_SERIES[career.series]) {
      carForm.set(t.id, clamp((carForm.get(t.id) || 0) + jitter(0.5), -3.5, 3.5));
    }
    // affinita' al tracciato: alcune piste favoriscono certe vetture
    const trackFit = new Map(TEAMS_BY_SERIES[career.series].map((t) => [t.id, jitter(isF1 ? 1.8 : 1.0)]));
    // forma del giorno di ogni pilota
    const dayForm = new Map(standingsDrivers.map((d) => [d.name, jitter(1.4)]));
    // gara pazza (pioggia, safety car): ordine molto piu' incerto, qui una rimonta diventa possibile
    const chaos = chance(isF1 ? 0.16 : 0.1) ? 5 + rnd() * 5 : 0;

    // QUALIFICA: skill + vettura (con forma e tracciato) + forma del giorno
    const perf = (d) => {
      const car = teamById(career.series, d.teamId);
      return d.skill * W.skill
        + (car.rating + (carForm.get(car.id) || 0) + (trackFit.get(car.id) || 0)) * W.car
        + (dayForm.get(d.name) || 0)
        + jitter(FORM_JIT);
    };
    const quali = standingsDrivers
      .map((d) => ({ d, q: perf(d) }))
      .sort((a, b) => b.q - a.q);
    const myQuali = quali.findIndex((x) => x.d.isPlayer) + 1;
    if (myQuali === 1) poles += 1;
    quals.push(myQuali);

    // GARA
    let myPos = 0; let myPoints = 0; let dnf = false;
    if (chance(dnfChance(career.series, myTeam.rating))) {
      dnf = true; dnfs += 1;
    } else {
      // posizione di gara: partenza + ritmo gara + affidabilità degli altri
      const race = standingsDrivers
        .map((d) => {
          const q = quali.find((x) => x.d === d).q;
          // il DNF del giocatore e' gia' stato deciso sopra: qui solo per gli altri
          const dnfRoll = d.isPlayer ? 0 : (chance(dnfChance(career.series, teamById(career.series, d.teamId).rating)) ? -999 : 0);
          return { d, s: q * 0.55 + perf(d) * 0.45 + (chaos ? jitter(chaos) : 0) + dnfRoll };
        })
        .filter((x) => x.s > -100)
        .sort((a, b) => b.s - a.s);
      myPos = race.findIndex((x) => x.d.isPlayer) + 1;
      if (myPos === 0) { dnf = true; dnfs += 1; }
      const others = race.filter((x) => !x.d.isPlayer);
      const POINTS = series.points;
      others.forEach((x, i) => { if (i < POINTS.length) addPts(x.d.name, POINTS[i]); });
      if (!dnf && myPos >= 1 && myPos <= POINTS.length) {
        myPoints = POINTS[myPos - 1];
        addPts(career.name, myPoints);
      }
      if (!dnf) {
        if (myPos === 1) wins += 1;
        if (myPos <= 3) podiums += 1;
        best = Math.min(best, myPos);
        worst = Math.max(worst, myPos);
      }
    }

    results.push({
      round: r + 1,
      name: calendar[r],
      quali: myQuali,
      pos: dnf ? null : myPos,
      points: myPoints,
      dnf,
    });
  }

  // CLASSIFICA FINALE
  const rows = standingsDrivers
    .map((d) => ({ name: d.name, teamId: d.teamId, isPlayer: !!d.isPlayer, teammate: !!d.teammate, points: pointsTable.get(d.name) || 0 }))
    .sort((a, b) => b.points - a.points)
    .map((r, i) => ({ ...r, pos: i + 1 }));
  const playerRow = rows.find((r) => r.isPlayer);
  const teammate = rows.find((r) => r.teammate);
  const title = playerRow.pos === 1;

  const outcome = { poles, wins, podiums, dnfs, best, worst };

  const season = {
    v: 1,
    series: career.series,
    teamId: career.teamId,
    age: career.age,
    rounds: series.rounds,
    results,
    standings: rows.slice(0, 10),
    playerPos: playerRow.pos,
    playerPoints: playerRow.points,
    teammatePos: teammate ? teammate.pos : null,
    teammateName: teammate ? teammate.name : null,
    title,
    ...outcome,
    events: rollSeasonEvents(outcome),
  };

  // Reputazione: conta l'overperformance rispetto alla macchina, non solo la posizione assoluta.
  // P11 in una Cadillac vale piu' di un P8 in una McLaren.
  const ratings = TEAMS_BY_SERIES[career.series].map((t) => t.rating);
  const rMin = Math.min(...ratings);
  const rMax = Math.max(...ratings);
  const gridSize = standingsDrivers.length;
  const expectedPos = 1 + ((rMax - myTeam.rating) / Math.max(1, rMax - rMin)) * (gridSize - 2);
  const repGain = clamp(
    (expectedPos - playerRow.pos) * 1.1
    + (title ? 12 : 0) + wins * 1.5 + podiums * 0.4,
    -3, 16,
  );
  career.reputation = clamp(career.reputation + repGain, 0, 100);
  career.trophies.races += series.rounds;

  return { season, career };
}

// ---------------- Sviluppo invernale ----------------

export function applyOffseason(career, programId) {
  const age = career.age;
  let delta = 0;
  if (age <= 23) delta = rndInt(1, 4);
  else if (age <= 28) delta = rndInt(0, 2);
  else delta = -rndInt(1, 3);
  if (programId === 'simulatore') delta += age <= 28 ? 1 : 0;
  if (programId === 'fisico' && age >= 30) delta += 1; // i veterani rallentano il calo
  if (programId === 'scuola' && career.reputation < 40) delta += 1;
  career.skill = clamp(career.skill + delta, 35, 99);
  career.age += 1;
  // Sponsorship & prize money
  if (career.series === 'F1') career.money = round1(career.money + 1 + career.reputation * 0.06);
  else career.money = round1(career.money + (career.money < 1 ? 0.4 : 0)); // aiuti se al verde
  return { delta };
}

export function promotionEligible(career) {
  const idx = SERIES_ORDER.indexOf(career.series);
  if (idx >= SERIES_ORDER.length - 1) return false;
  const last = career.seasons[career.seasons.length - 1];
  if (!last) return false;
  if (career.series === 'F3') return last.playerPos <= 4 || career.reputation >= 25;
  if (career.series === 'F2') return last.playerPos <= 3 || (last.playerPos <= 6 && career.reputation >= 45);
  return false;
}

export function demotion(career) {
  const last = career.seasons[career.seasons.length - 1];
  return last && last.playerPos >= 18 && career.series !== 'F1' && career.age >= 22;
}

export function checkAutoRetirement(career) {
  if (career.age >= 39) return true;
  if (career.age >= 34 && career.series === 'F1') {
    const last = career.seasons[career.seasons.length - 1];
    if (last && last.playerPos >= 15) return true;
  }
  return false;
}

// ---------------- Bookkeeping ----------------

export function commitTrophies(career, season) {
  if (season.title && season.series === 'F3') career.trophies.f3Title += 1;
  if (season.title && season.series === 'F2') career.trophies.f2Title += 1;
  if (season.title && season.series === 'F1') career.trophies.f1Title += 1;
  career.trophies.wins += season.wins;
  career.trophies.podiums += season.podiums;
  career.trophies.poles += season.poles;
  career.trophies.dnfs += season.dnfs;
}

export function commitSeason(career, season) {
  career.seasons.push(season);
  // il conteggio vittorie è derivato dalle stagioni: idempotente e auto-riparante
  career.trophies.wins = career.seasons.reduce((s, x) => s + x.wins, 0);
  career.trophies.podiums = career.seasons.reduce((s, x) => s + x.podiums, 0);
  career.trophies.poles = career.seasons.reduce((s, x) => s + x.poles, 0);
  career.trophies.dnfs = career.seasons.reduce((s, x) => s + x.dnfs, 0);
  career.trophies.races = career.seasons.reduce((s, x) => s + x.rounds, 0);
  career.trophies.f3Title = career.seasons.filter((s) => s.title && s.series === 'F3').length;
  career.trophies.f2Title = career.seasons.filter((s) => s.title && s.series === 'F2').length;
  career.trophies.f1Title = career.seasons.filter((s) => s.title && s.series === 'F1').length;
}

export function careerSummary(career) {
  const seasons = career.seasons;
  const bestPos = Math.min(...seasons.map((s) => s.playerPos), 99);
  const f1Seasons = seasons.filter((s) => s.series === 'F1');
  return {
    years: seasons.length,
    trophies: career.trophies,
    bestPos,
    bestSeries: SERIES_ORDER[Math.max(...seasons.map((s) => SERIES_ORDER.indexOf(s.series)))],
    f1Seasons: f1Seasons.length,
    score: careerScore(career, seasons.length, career.trophies),
  };
}

function careerScore(career, years, trophies) {
  return Math.min(1000, Math.round(
    trophies.f1Title * 150 + trophies.f2Title * 60 + trophies.f3Title * 40
    + trophies.wins * 12 + trophies.podiums * 5 + trophies.poles * 4 + years * 8,
  ));
}

import { careerVerdict } from '../data/events.js';
export { careerVerdict };
