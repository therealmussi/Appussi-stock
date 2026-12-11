// ============================================================
// DREAM F1 — eventi, momenti salienti, verdetti, meta premi
// ============================================================

import { jitter, chance } from '../engine/rng.js';

export const GAME = { SAVE_KEY: 'dream-f1-save-v1', SAVE_VERSION: 1 };

// Programmi di inverno
export const PROGRAMS = [
  { id: 'simulatore', label: 'Simulatore & telemetria', icon: '\ud83d\udcbb', desc: '+ tecnica pura: impara ogni pista a memoria.', focus: 'skill' },
  { id: 'fisico', label: 'Preparazione atletica', icon: '\ud83f\udcbf', desc: 'collo, resistenza, riflessi: costanza tutto l\u2019anno.', focus: 'costanza' },
  { id: 'scuola', label: 'Academy & mentor', icon: '\ud83c\udfeb', desc: 'i veterani ti insegnano a gestire le gare.', focus: 'maturita' },
];

export const TALENT_LABELS = {
  1: 'Prospetto', 2: 'Promessa', 3: 'Talentino', 4: 'Fuoriclasse', 5: 'Fenomeno',
};
export const BUDGET_LABELS = {
  1: 'Famiglia normale', 2: 'Piccoli sponsor', 3: 'Accademia regionale', 4: 'Accademia F1', 5: 'Programma junior di un team F1',
};

// Eventi di stagione (durante l\u2019anno)
const EVENT_POOL = [
  { id: 'pioggia', text: 'Gara pazzesca sotto il diluvio: grandi sorpassi.', tone: 'sky', need: 'race' },
  { id: 'motore', text: 'Guasto meccanico: ritiro quando sembrava andata bene.', tone: 'rose', need: 'dnf' },
  { id: 'contatto', text: 'Contatto al primo giro, ala danneggiata: gara rovinata.', tone: 'rose', need: 'badrace' },
  { id: 'safety', text: 'Safety car perfetta per la strategia del team.', tone: 'emerald', need: 'goodrace' },
  { id: 'pole', text: 'Pole position strabiliante in qualifica.', tone: 'amber', need: 'pole' },
  { id: 'rimonta', text: 'Rimonta mostruosa dal fondo della griglia.', tone: 'sky', need: 'goodrace' },
  { id: 'radio', text: '\u201cSei il pi\u00f9 veloce in pista, keep pushing\u201d \u2014 il muretto esulta.', tone: 'emerald', need: 'goodrace' },
  { id: 'penalita', text: 'Penalit\u00e0 di 5 secondi che costa la zona punti.', tone: 'rose', need: 'midrace' },
  { id: 'test', text: 'Test privato molto produttivo: setup trovato.', tone: 'emerald' },
  { id: 'rumor', text: 'I giornali parlano di te: \u201cil prossim grande talento?\u201d', tone: 'sky' },
  { id: 'duello', text: 'Duello ruota a ruota per quattro giri: fegato puro.', tone: 'amber' },
  { id: 'crew', text: 'Pit stop da 2.1s: il box ti regala la posizione.', tone: 'emerald', need: 'goodrace' },
];

export function rollSeasonEvents(outcome) {
  const events = [];
  const pool = EVENT_POOL.filter((e) => {
    if (!e.need) return true;
    if (e.need === 'dnf') return outcome.dnfs > 0;
    if (e.need === 'pole') return outcome.poles > 0;
    if (e.need === 'badrace') return outcome.worst > 12;
    if (e.need === 'goodrace') return outcome.best <= 5;
    if (e.need === 'midrace') return outcome.best > 6;
    return true;
  });
  const count = 2 + (chance(0.6) ? 1 : 0);
  const used = new Set();
  for (let i = 0; i < count && pool.length; i += 1) {
    const idx = Math.floor(jitter(pool.length) * 0.5 + pool.length / 2) % pool.length || 0;
    const e = pool[Math.floor(Math.random() * pool.length)];
    if (used.has(e.id)) continue;
    used.add(e.id);
    events.push(e);
  }
  return events;
}

// Verdetti narrativi di fine carriera
export function careerVerdict(trophies, years, bestPos) {
  if (trophies.f1Title >= 4) return { title: 'Leggenda della Formula 1', tone: 'emerald', icon: '\ud83d\udc51', text: 'Entrano nel pantheon con Clark, Senna e Schumacher. Le tua monoposto faranno scolpire la tua statua a Maranello o a Milton Keynes.' };
  if (trophies.f1Title >= 1) return { title: 'Campione del Mondo', tone: 'emerald', icon: '\ud83c\udfc6', text: 'Il titolo mondiale: la vetta che pochi toccano. Il tuo nome rester\u00e0 inciso nel libro d\u2019oro della F1 per sempre.' };
  if (trophies.wins >= 25) return { title: 'Signore delle Gare', tone: 'sky', icon: '\ud83c\udfc1', text: 'Mai il titolo ma uno dei pi\u00f9 vincenti della tua generazione: ogni domenica in cui la tua macchina permetteva di vincere, tu vincevi.' };
  if (trophies.wins >= 10) return { title: 'Fuoriclasse Sfortunato', tone: 'sky', icon: '\ud83c\udfc2', text: 'Tanto talento, troppi anni in macchine sbagliate. Le tue vittorie restano capolavori di guida pura.' };
  if (trophies.podiums >= 15) return { title: 'Primo Piano Perenne', tone: 'amber', icon: '\ud83c\udf96\ufe0f', text: 'Il tuo nome nel podio pi\u00f9 volte: regolarit\u00e0 d\u2019elite che i team cercano sempre.' };
  if (bestPos === 1) return { title: 'Re delle Junior', tone: 'amber', icon: '\ud83d\ude80', text: 'Hai dominato le formule propedeutiche. La F1 \u00e8 stata un braccio di ferro troppo duro, ma nei paddock minori eri il numero uno.' };
  if (years >= 8) return { title: 'Veterano del Paddock', tone: 'slate', icon: '\ud83e\uddd4', text: 'Anni di gare, viaggi e box: il paddock ti conosce tutti. Rispetto enorme, trofei pochi.' };
  return { title: 'Il Sogno Inseguoto', tone: 'slate', icon: '\ud83c\udfc1', text: 'Hai vissuto il sogno dei kart su una griglia vera. Pochi ci arrivano: nessuno te lo toglie.' };
}

// Career Score (0-1000) per confronto tra carriere
export function careerScore(trophies, years, series) {
  return Math.min(1000, Math.round(
    trophies.f1Title * 150 + trophies.f2Title * 60 + trophies.f3Title * 40
    + trophies.wins * 12 + trophies.podiums * 5 + trophies.poles * 4
    + years * 8 + (series === 'F1' ? 60 : series === 'F2' ? 20 : 0),
  ));
}

export const roleLabel = () => 'Pilota';
