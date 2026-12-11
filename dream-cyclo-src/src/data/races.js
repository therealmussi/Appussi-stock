// ============================================================
// DREAMCYCLO — dati: i tre grandi giri, tappe, maglie, team
// ============================================================

export const SPECIALTIES = [
  { id: 'climber', label: 'Scalatore', icon: '⛰️', desc: 'Re dei passi: dove si decide la corsa.' },
  { id: 'sprinter', label: 'Velocista', icon: '⚡', desc: 'Il volo finale nelle tappe in pianura.' },
  { id: 'tuttofare', label: 'Tuttofare', icon: '🚴', desc: 'Buono dappertutto, re di niente.' },
  { id: 'cronoman', label: 'Cronoman', icon: '⏱️', desc: 'La contro il tempo è la tua arma.' },
];

// Team WorldTour (nome, colori)
// Logo ufficiali: catena di candidati Wikipedia/Wikimedia (URL diretto -> Special:FilePath).
// Verificati via ricerca; i nomi file alternativi sono fallback dietro la catena onError del Crest.
const WM = (site, fn) => `https://upload.wikimedia.org/wikipedia/${site}/${fn}`;
const FP = (site, fn) => (site === 'commons'
  ? `https://commons.wikimedia.org/wiki/Special:FilePath/${fn}`
  : `https://${site}.wikipedia.org/wiki/Special:FilePath/${fn}`);

export const TEAMS = [
  {
    id: 'UAE', name: 'UAE Team Emirates', short: 'UAE', primary: '#C8102E', secondary: '#111111', rating: 90,
    logo: [
      WM('en', 'c/c8/UAE_Team_Emirates.png'), FP('en', 'UAE_Team_Emirates.png'),
      FP('en', 'UAE_Team_Emirates_XRG_logo.png'),
      WM('fr', 'e/e5/Logo_uae_team_emirates.jpg'), FP('fr', 'Logo_uae_team_emirates.jpg'),
    ],
  },
  {
    id: 'VIS', name: 'Visma | Lease a Bike', short: 'VIS', primary: '#F7D617', secondary: '#111111', rating: 89,
    logo: [
      WM('en', 'b/be/Visma-Lease_a_Bike_logo.svg'), FP('en', 'Visma-Lease_a_Bike_logo.svg'),
      FP('en', 'Visma-Lease_a_Bike_logo.png'), FP('commons', 'Visma-Lease_a_Bike_logo.svg'),
    ],
  },
  {
    id: 'INE', name: 'INEOS Grenadiers', short: 'INE', primary: '#1F4E79', secondary: '#D64541', rating: 86,
    logo: [
      WM('commons', '9/94/Netcompany_INEOS_logo.svg'), FP('commons', 'Netcompany_INEOS_logo.svg'),
      FP('en', 'INEOS_Grenadiers_logo.png'), FP('en', 'INEOS_Grenadiers.png'),
    ],
  },
  {
    id: 'BOR', name: 'Red Bull–BORA', short: 'BOR', primary: '#00205B', secondary: '#DB0A40', rating: 85,
    logo: [
      WM('commons', 'd/d7/Bora%E2%80%93Hansgrohe_logo.png'), FP('commons', 'Bora%E2%80%93Hansgrohe_logo.png'),
      WM('fr', 'd/d5/Logo_Bora-Hansgrohe_2024.svg'), FP('fr', 'Logo_Bora-Hansgrohe_2024.svg'),
      FP('commons', 'Red_Bull%E2%80%93BORA%E2%80%93hansgrohe_logo.svg'),
    ],
  },
  {
    id: 'LTK', name: 'Lidl-Trek', short: 'LTK', primary: '#E2001A', secondary: '#111111', rating: 83,
    logo: [
      WM('commons', '8/84/Lidl%E2%80%93Trek_logo.png'), FP('commons', 'Lidl%E2%80%93Trek_logo.png'),
      FP('en', 'Lidl-Trek_logo.svg'),
    ],
  },
  {
    id: 'SOQ', name: 'Soudal Quick-Step', short: 'SOQ', primary: '#004B93', secondary: '#F5C518', rating: 82,
    logo: [
      WM('en', 'e/e8/Soudal_Quick-Step_logo.png'), FP('en', 'Soudal_Quick-Step_logo.png'),
      WM('fr', 'c/c1/Soudal-quick-step.svg'), FP('fr', 'Soudal-quick-step.svg'),
      FP('commons', 'Soudal_Quick-Step_logo.svg'),
    ],
  },
  {
    id: 'EF', name: 'EF Education', short: 'EF', primary: '#28BFE9', secondary: '#E11277', rating: 79,
    logo: [
      WM('commons', 'f/fc/EF_Education-EasyPost_Logo.svg'), FP('commons', 'EF_Education-EasyPost_Logo.svg'),
      FP('en', 'EF_Education-EasyPost_logo.png'),
    ],
  },
  {
    id: 'MOV', name: 'Movistar', short: 'MOV', primary: '#00A6E2', secondary: '#111111', rating: 78,
    logo: [
      FP('commons', 'Movistar_Team_(cyclisme).svg'), FP('en', 'Movistar_Team_logo.svg'),
      FP('commons', 'Movistar_Team_logo.svg'), FP('en', 'Movistar_Team.png'),
    ],
  },
  {
    id: 'JAY', name: 'Team Jayco AlUla', short: 'JAY', primary: '#1F7A5C', secondary: '#F5C518', rating: 78,
    logo: [
      FP('commons', 'Team_Jayco_AlUla_logo.svg'), FP('en', 'Team_Jayco_AlUla_logo.png'),
      FP('en', 'Team_Jayco_AlUla.png'), FP('commons', 'Team_BikeExchange-Jayco_logo.svg'),
    ],
  },
  {
    id: 'AST', name: 'Astana Qazaqstan', short: 'AST', primary: '#00A7B5', secondary: '#0B4EA2', rating: 75,
    logo: [
      FP('commons', 'Astana_Qazaqstan_Team_logo.svg'), FP('en', 'Astana_Qazaqstan_Team_logo.png'),
      FP('en', 'Astana_Qazaqstan_Team.png'), FP('commons', 'Astana_Premier_Tech_logo.svg'),
    ],
  },
  {
    id: 'FDJ', name: 'Groupama-FDJ', short: 'FDJ', primary: '#1D3C6E', secondary: '#E30613', rating: 77,
    logo: [
      FP('commons', 'Groupama-FDJ_logo.svg'), FP('en', 'Groupama-FDJ_logo.png'),
      FP('en', 'Groupama-FDJ.png'), FP('en', 'Groupama-FDJ_United_logo.svg'),
    ],
  },
  {
    id: 'UNO', name: 'Uno-X Mobility', short: 'UNO', primary: '#F0552B', secondary: '#F7D617', rating: 74,
    logo: [
      FP('commons', 'Uno-X_Mobility_logo.svg'), FP('en', 'Uno-X_Mobility_logo.png'),
      FP('en', 'Uno-X_Mobility.png'), FP('commons', 'Uno-X_logo.svg'),
    ],
  },
];

export const teamById = (id) => TEAMS.find((t) => t.id === id);

// I tre grandi giri: nomi ufficiali, maglie con colori reali, 21 tappe
export const RACES = {
  tour: {
    id: 'tour',
    name: 'Tour de France',
    icon: '🇫🇷',
    color: '#F5D547',
    logo: [
      WM('commons', 'e/eb/Tour_de_France_logo.svg'), FP('commons', 'Tour_de_France_logo.svg'),
      WM('commons', '0/00/Tour_de_France_logo_%282018%29.svg'), FP('commons', 'Tour_de_France_logo_(2018).svg'),
    ],
    desc: 'La Grande Boucle: la corsa più famosa del mondo.',
    jerseys: {
      leader: { name: 'Maglia Gialla', color: '#F5D547', text: '#111111' },
      points: { name: 'Maglia Verde', color: '#6FBF4B', text: '#111111' },
      kom: { name: 'Maglia a Pois', color: '#F5F5F5', text: '#ED2E38' },
      young: { name: 'Maglia Bianca', color: '#FFFFFF', text: '#111111' },
    },
    stages: [
      { n: 1, from: 'Lille', to: 'Lille', km: 185, type: 'piana' },
      { n: 2, from: 'Lille', to: 'Boulogne-sur-Mer', km: 209, type: 'collina' },
      { n: 3, from: 'Valenciennes', to: 'Dunkerque', km: 178, type: 'piana' },
      { n: 4, from: 'Amiens', to: 'Rouen', km: 173, type: 'collina' },
      { n: 5, from: 'Caen', to: 'Caen', km: 33, type: 'crono' },
      { n: 6, from: 'Bayeux', to: 'Vire', km: 202, type: 'collina' },
      { n: 7, from: 'Saint-Malo', to: 'Quimper', km: 197, type: 'collina' },
      { n: 8, from: 'Loudéac', to: 'Lorient', km: 184, type: 'piana' },
      { n: 9, from: 'Tours', to: 'Châteauroux', km: 191, type: 'piana' },
      { n: 10, from: 'Ennezat', to: 'Le Mont-Dore', km: 165, type: 'montagna' },
      { n: 11, from: 'Tulle', to: 'Toulouse', km: 211, type: 'collina' },
      { n: 12, from: 'Auch', to: 'Hautacam', km: 181, type: 'montagna' },
      { n: 13, from: 'Lourdes', to: 'Peyragudes', km: 171, type: 'montagna' },
      { n: 14, from: 'Pau', to: 'Saint-Lary Pla d\u2019Adet', km: 152, type: 'montagna' },
      { n: 15, from: 'Muret', to: 'Carcassonne', km: 169, type: 'piana' },
      { n: 16, from: 'Gruissan', to: 'Nîmes', km: 189, type: 'piana' },
      { n: 17, from: 'Saint-Paul-Trois-Châteaux', to: 'Superdévoluy', km: 163, type: 'collina' },
      { n: 18, from: 'Gap', to: 'Barcelonnette', km: 171, type: 'montagna' },
      { n: 19, from: 'Embrun', to: 'Isola 2000', km: 145, type: 'montagna' },
      { n: 20, from: 'Nice', to: 'Col de la Couillole', km: 132, type: 'montagna' },
      { n: 21, from: 'Monaco', to: 'Parigi \u2014 Champs-\u00c9lys\u00e9es', km: 132, type: 'piana' },
    ],
  },
  giro: {
    id: 'giro',
    name: 'Giro d\u2019Italia',
    icon: '🇮🇹',
    color: '#EC709D',
    logo: [
      WM('commons', 'b/b3/Giro_d%27Italia_-_Logo_2018.svg'), FP('commons', "Giro_d'Italia_-_Logo_2018.svg"),
      WM('commons', '9/9c/Giro_d%E2%80%99Italia_logo.svg'), FP('commons', 'Giro_d%E2%80%99Italia_logo.svg'),
    ],
    desc: 'La Corsa Rosa: le montagne più dure d\u2019Europa.',
    jerseys: {
      leader: { name: 'Maglia Rosa', color: '#EC709D', text: '#111111' },
      points: { name: 'Maglia Ciclamino', color: '#B95BC6', text: '#111111' },
      kom: { name: 'Maglia Azzurra', color: '#5CB8E8', text: '#111111' },
      young: { name: 'Maglia Bianca', color: '#FFFFFF', text: '#111111' },
    },
    stages: [
      { n: 1, from: 'Torino', to: 'Torino', km: 156, type: 'collina' },
      { n: 2, from: 'San Maurizio Canavese', to: 'Ceres', km: 150, type: 'collina' },
      { n: 3, from: 'Novara', to: 'Fossano', km: 166, type: 'piana' },
      { n: 4, from: 'Acqui Terme', to: 'Andora', km: 190, type: 'collina' },
      { n: 5, from: 'Genova', to: 'Lucca', km: 179, type: 'collina' },
      { n: 6, from: 'Viareggio', to: 'Rapolano Terme', km: 180, type: 'collina' },
      { n: 7, from: 'Foligno', to: 'Perugia', km: 31, type: 'crono' },
      { n: 8, from: 'Spoleto', to: 'Prati di Tivo', km: 153, type: 'montagna' },
      { n: 9, from: 'Avezzano', to: 'Napoli', km: 214, type: 'piana' },
      { n: 10, from: 'Pompei', to: 'Cusano Mutri', km: 142, type: 'montagna' },
      { n: 11, from: 'Foiano', to: 'Castruccio CAR', km: 208, type: 'piana' },
      { n: 12, from: 'Lido di Camaiore', to: 'Riomaggiore', km: 172, type: 'collina' },
      { n: 13, from: 'Lucca', to: 'Fano', km: 180, type: 'piana' },
      { n: 14, from: 'Cento', to: 'Cesena', km: 171, type: 'collina' },
      { n: 15, from: 'Castelraimondo', to: 'Cusano Mutri', km: 185, type: 'montagna' },
      { n: 16, from: 'Rovigo', to: 'Vicenza', km: 33, type: 'crono' },
      { n: 17, from: 'San Polo di Piave', to: 'Padola', km: 159, type: 'montagna' },
      { n: 18, from: 'Feltre', to: 'Santa Cristina Valgardena', km: 166, type: 'montagna' },
      { n: 19, from: 'Mortegliano', to: 'Sappada', km: 151, type: 'montagna' },
      { n: 20, from: 'Alba', to: 'Sestriere', km: 205, type: 'montagna' },
      { n: 21, from: 'Torino', to: 'Roma', km: 142, type: 'piana' },
    ],
  },
  vuelta: {
    id: 'vuelta',
    name: 'Vuelta a Espa\u00f1a',
    icon: '🇪🇸',
    color: '#E13138',
    logo: [
      WM('commons', '4/4b/La_Vuelta_%28Spain%29_logo.svg'), FP('commons', 'La_Vuelta_(Spain)_logo.svg'),
      WM('commons', '6/6c/Logo_La_Vuelta_-_2017.svg'), FP('commons', 'Logo_La_Vuelta_-_2017.svg'),
    ],
    desc: 'La Vuelta: salite esplosive e calore estivo.',
    jerseys: {
      leader: { name: 'Maglia Rossa', color: '#E13138', text: '#FFFFFF' },
      points: { name: 'Maglia Verde', color: '#6FBF4B', text: '#111111' },
      kom: { name: 'Maglia a Pois Blu', color: '#3E5FA8', text: '#FFFFFF' },
      young: { name: 'Maglia Bianca', color: '#FFFFFF', text: '#111111' },
    },
    stages: [
      { n: 1, from: 'Lisbona', to: 'Lisbona', km: 12, type: 'crono' },
      { n: 2, from: 'Cascais', to: '\u00c9vora', km: 194, type: 'piana' },
      { n: 3, from: '\u00c9vora', to: 'Badajoz', km: 191, type: 'piana' },
      { n: 4, from: 'Plasencia', to: 'Pico Villuercas', km: 171, type: 'montagna' },
      { n: 5, from: 'Fuente del Maestre', to: 'Sevilla', km: 177, type: 'piana' },
      { n: 6, from: 'Jerez', to: 'Yunquera', km: 185, type: 'collina' },
      { n: 7, from: 'Archidona', to: 'C\u00f3rdoba', km: 181, type: 'collina' },
      { n: 8, from: '\u00dabeda', to: 'Cazorla', km: 159, type: 'montagna' },
      { n: 9, from: 'Motril', to: 'Sierra Nevada', km: 172, type: 'montagna' },
      { n: 10, from: 'Guadix', to: 'Valencia', km: 199, type: 'piana' },
      { n: 11, from: 'Valencia', to: 'Valencia', km: 30, type: 'crono' },
      { n: 12, from: 'Oropesa del Mar', to: 'Portell de Morella', km: 171, type: 'collina' },
      { n: 13, from: 'Lleida', to: 'Andorra — Pal Arinsal', km: 176, type: 'montagna' },
      { n: 14, from: 'Zaragoza', to: 'Zaragoza', km: 162, type: 'piana' },
      { n: 15, from: 'Infiesto', to: 'Arrionda', km: 173, type: 'montagna' },
      { n: 16, from: 'Luanco', to: 'Lagos de Somiedo', km: 181, type: 'montagna' },
      { n: 17, from: 'Aranda de Duero', to: 'Pajares', km: 173, type: 'collina' },
      { n: 18, from: 'Valladolid', to: 'La Bola del Mundo', km: 159, type: 'montagna' },
      { n: 19, from: 'Rueda', to: 'Alto de Moncalvillo', km: 173, type: 'montagna' },
      { n: 20, from: 'Villarcayo', to: 'Pic\u00f3n Blanco', km: 165, type: 'montagna' },
      { n: 21, from: 'Madrid', to: 'Madrid', km: 101, type: 'piana' },
    ],
  },
};

// Rivali reali per specialità
export const GC_RIVALS = [
  { name: 'Tadej Poga\u010dar', teamId: 'UAE', montagna: 96, cron: 90, sprint: 70 },
  { name: 'Jonas Vingegaard', teamId: 'VIS', montagna: 95, cron: 88, sprint: 55 },
  { name: 'Remco Evenepoel', teamId: 'SOQ', montagna: 88, cron: 96, sprint: 50 },
  { name: 'Primo\u017e Rogli\u010d', teamId: 'BOR', montagna: 90, cron: 89, sprint: 50 },
  { name: 'Jo\u00e3o Almeida', teamId: 'UAE', montagna: 86, cron: 85, sprint: 45 },
  { name: 'Richard Carapaz', teamId: 'EF', montagna: 89, cron: 72, sprint: 45 },
  { name: 'Geraint Thomas', teamId: 'INE', montagna: 84, cron: 84, sprint: 40 },
  { name: 'Juan Ayuso', teamId: 'UAE', montagna: 85, cron: 80, sprint: 50 },
  { name: 'Adam Yates', teamId: 'UAE', montagna: 85, cron: 78, sprint: 40 },
  { name: 'Mikel Landa', teamId: 'SOQ', montagna: 84, cron: 70, sprint: 35 },
  { name: 'Enric Mas', teamId: 'MOV', montagna: 86, cron: 74, sprint: 35 },
  { name: 'Simon Yates', teamId: 'VIS', montagna: 86, cron: 76, sprint: 40 },
];

export const SPRINT_RIVALS = [
  { name: 'Jonathan Milan', teamId: 'LTK', sprint: 94 },
  { name: 'Tim Merlier', teamId: 'SOQ', sprint: 93 },
  { name: 'Jasper Philipsen', teamId: 'UNO', sprint: 92 },
  { name: 'Dylan Groenewegen', teamId: 'JAY', sprint: 90 },
  { name: 'Mads Pedersen', teamId: 'LTK', sprint: 89 },
  { name: 'Biniam Girmay', teamId: 'AST', sprint: 88 },
  { name: 'Olav Kooij', teamId: 'VIS', sprint: 87 },
  { name: 'Fabio Jakobsen', teamId: 'EF', sprint: 86 },
  { name: 'Arnaud De Lie', teamId: 'FDJ', sprint: 86 },
  { name: 'Kaden Groves', teamId: 'MOV', sprint: 85 },
];
