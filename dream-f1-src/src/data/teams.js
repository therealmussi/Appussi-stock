// ============================================================
// DREAM F1 — dati: griglie, calendari, punti, loghi
// Team F1 verificati via site.api.espn.com (stagione 2026):
// Alpine, Aston Martin, Audi, Cadillac, Ferrari, Haas, McLaren,
// Mercedes, Racing Bulls, Red Bull, Williams.
// ============================================================

export const SERIES = {
  F3: { id: 'F3', name: 'Formula 3', rounds: 10, points: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1] },
  F2: { id: 'F2', name: 'Formula 2', rounds: 14, points: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1] },
  F1: { id: 'F1', name: 'Formula 1', rounds: 24, points: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1] },
};

export const SERIES_ORDER = ['F3', 'F2', 'F1'];

// --- Formula 1 (grid 2026: 12 team, 20 sedili titolari) ---
export const F1_TEAMS = [
  { id: 'MCL', name: 'McLaren', short: 'MCL', primary: '#FF8700', secondary: '#111111', rating: 93 },
  { id: 'RBR', name: 'Red Bull', short: 'RBR', primary: '#3671C6', secondary: '#F5D547', rating: 91 },
  { id: 'FER', name: 'Ferrari', short: 'FER', primary: '#DC0000', secondary: '#FFF500', rating: 90 },
  { id: 'MER', name: 'Mercedes', short: 'MER', primary: '#00D2BE', secondary: '#111111', rating: 89 },
  { id: 'AST', name: 'Aston Martin', short: 'AST', primary: '#006F62', secondary: '#CEDC00', rating: 86 },
  { id: 'RB', name: 'Racing Bulls', short: 'RB', primary: '#6692FF', secondary: '#E10600', rating: 83 },
  { id: 'ALP', name: 'Alpine', short: 'ALP', primary: '#0093CC', secondary: '#FF87BC', rating: 82 },
  { id: 'WIL', name: 'Williams', short: 'WIL', primary: '#64C4FF', secondary: '#0A1E33', rating: 81 },
  { id: 'HAS', name: 'Haas', short: 'HAS', primary: '#B6BABD', secondary: '#E10600', rating: 79 },
  { id: 'AUD', name: 'Audi', short: 'AUD', primary: '#FF2D00', secondary: '#111111', rating: 78 },
  { id: 'CAD', name: 'Cadillac', short: 'CAD', primary: '#D0B074', secondary: '#0A0A0A', rating: 76 },
];

// --- Formula 2 (team reali) ---
export const F2_TEAMS = [
  { id: 'PRE', name: 'Prema Racing', short: 'PRE', primary: '#E30613', secondary: '#FFD200', rating: 79 },
  { id: 'ART', name: 'ART Grand Prix', short: 'ART', primary: '#C5A253', secondary: '#111111', rating: 78 },
  { id: 'ROD', name: 'Rodin Motorsport', short: 'ROD', primary: '#0A3A82', secondary: '#7FD1F0', rating: 76 },
  { id: 'TRI', name: 'Trident', short: 'TRI', primary: '#E8442C', secondary: '#1B2A4A', rating: 76 },
  { id: 'INV', name: 'Invicta Racing', short: 'INV', primary: '#E4002B', secondary: '#FFD200', rating: 75 },
  { id: 'DAM', name: 'DAMS Lucas Oil', short: 'DAM', primary: '#0E2C5C', secondary: '#F5A623', rating: 74 },
  { id: 'HIT', name: 'Hitech TGR', short: 'HIT', primary: '#D51317', secondary: '#C0C0C0', rating: 73 },
  { id: 'MPM', name: 'MP Motorsport', short: 'MPM', primary: '#F25C19', secondary: '#111111', rating: 73 },
  { id: 'CAM', name: 'Campos Racing', short: 'CAM', primary: '#FF6A00', secondary: '#0A1E33', rating: 72 },
  { id: 'VAM', name: 'Van Amersfoort', short: 'VAM', primary: '#F5A623', secondary: '#111111', rating: 70 },
];

// --- Formula 3 (team reali) ---
export const F3_TEAMS = [
  { id: 'P3', name: 'Prema Racing', short: 'PRE', primary: '#E30613', secondary: '#FFD200', rating: 74 },
  { id: 'T3', name: 'Trident', short: 'TRI', primary: '#E8442C', secondary: '#1B2A4A', rating: 73 },
  { id: 'A3', name: 'ART Grand Prix', short: 'ART', primary: '#C5A253', secondary: '#111111', rating: 73 },
  { id: 'M3', name: 'MP Motorsport', short: 'MPM', primary: '#F25C19', secondary: '#111111', rating: 72 },
  { id: 'H3', name: 'Hitech TGR', short: 'HIT', primary: '#D51317', secondary: '#C0C0C0', rating: 71 },
  { id: 'C3', name: 'Campos Racing', short: 'CAM', primary: '#FF6A00', secondary: '#0A1E33', rating: 70 },
  { id: 'R3', name: 'Rodin Motorsport', short: 'ROD', primary: '#0A3A82', secondary: '#7FD1F0', rating: 69 },
  { id: 'D3', name: 'DAMS Lucas Oil', short: 'DAM', primary: '#0E2C5C', secondary: '#F5A623', rating: 68 },
  { id: 'X3', name: 'AIX Racing', short: 'AIX', primary: '#20BFA9', secondary: '#111111', rating: 66 },
  { id: 'V3', name: 'Van Amersfoort', short: 'VAM', primary: '#F5A623', secondary: '#111111', rating: 65 },
];

export const TEAMS_BY_SERIES = { F1: F1_TEAMS, F2: F2_TEAMS, F3: F3_TEAMS };

export const teamById = (series, id) => (TEAMS_BY_SERIES[series] || []).find((t) => t.id === id);

// --- Costo sedili nelle categorie minori (€M) e stipendi F1 (€M/anno) ---
export const seatPrice = (series, team) => {
  if (series === 'F1') return 0; // in F1 ti pagano
  const base = series === 'F3' ? 0.8 : 1.6;
  return Math.round((base + (team.rating - 64) * 0.09) * 10) / 10;
};

export const f1Salary = (team) => Math.round((0.4 + (team.rating - 74) * 0.75) * 10) / 10;

// --- Calendari reali ---
export const CALENDARS = {
  F1: [
    'GP d\u2019Australia \u2014 Melbourne', 'GP di Cina \u2014 Shanghai', 'GP del Giappone \u2014 Suzuka',
    'GP del Bahrain \u2014 Sakhir', 'GP dell\u2019Arabia Saudita \u2014 Jeddah', 'GP di Miami',
    'GP dell\u2019Emilia-Romagna \u2014 Imola', 'GP di Monaco', 'GP del Canada \u2014 Montr\u00e9al',
    'GP di Spagna \u2014 Barcellona', 'GP d\u2019Austria \u2014 Spielberg', 'GP di Gran Bretagna \u2014 Silverstone',
    'GP del Belgio \u2014 Spa-Francorchamps', 'GP d\u2019Ungheria \u2014 Budapest', 'GP d\u2019Olanda \u2014 Zandvoort',
    'GP d\u2019Italia \u2014 Monza', 'GP dell\u2019Azerbaigian \u2014 Baku', 'GP di Singapore',
    'GP degli Stati Uniti \u2014 Austin', 'GP del Messico \u2014 Citt\u00e0 del Messico',
    'GP del Brasile \u2014 San Paolo', 'GP di Las Vegas', 'GP del Qatar \u2014 Lusail', 'GP di Abu Dhabi \u2014 Yas Marina',
  ],
  F2: [
    'Bahrain \u2014 Sakhir', 'Arabia Saudita \u2014 Jeddah', 'Australia \u2014 Melbourne',
    'Emilia-Romagna \u2014 Imola', 'Monaco', 'Spagna \u2014 Barcellona', 'Austria \u2014 Spielberg',
    'Gran Bretagna \u2014 Silverstone', 'Belgio \u2014 Spa-Francorchamps', 'Ungheria \u2014 Budapest',
    'Italia \u2014 Monza', 'Azerbaigian \u2014 Baku', 'Qatar \u2014 Lusail', 'Abu Dhabi \u2014 Yas Marina',
  ],
  F3: [
    'Bahrain \u2014 Sakhir', 'Arabia Saudita \u2014 Jeddah', 'Australia \u2014 Melbourne',
    'Emilia-Romagna \u2014 Imola', 'Monaco', 'Spagna \u2014 Barcellona', 'Austria \u2014 Spielberg',
    'Gran Bretagna \u2014 Silverstone', 'Ungheria \u2014 Budapest', 'Italia \u2014 Monza',
  ],
};

// --- Loghi: catena di candidati CDN con fallback al badge colorato ---
// ESPN espone i team F1 via API ma senza URL logo verificabili dalla sandbox:
// proviamo i pattern noti in ordine; al primo errore si passa al successivo,
// in ultima istanza resta il badge ufficiale colorato del team (mai rotto).
const slugOf = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const F1_SLUGS = {
  MCL: 'mclaren', RBR: 'red-bull', FER: 'ferrari', MER: 'mercedes', AST: 'aston-martin',
  RB: 'racing-bulls', ALP: 'alpine', WIL: 'williams', HAS: 'haas', AUD: 'audi', CAD: 'cadillac',
};

export function logoCandidates(series, team) {
  if (series !== 'F1' || !team) return [];
  const slug = F1_SLUGS[team.id] || slugOf(team.name);
  return [
    `https://a.espncdn.com/i/teamlogos/racing/f1/500/${slug}.png`,
    `https://a.espncdn.com/i/teamlogos/racing/500/${slug}.png`,
    `https://a.espncdn.com/i/teamlogos/f1/500/${slug}.png`,
  ];
}
