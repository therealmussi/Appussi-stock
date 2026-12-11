import { teamById } from '../data/races.js';

// Badge squadra ciclistica: sempre il badge colorato ufficiale del team
// (per il ciclismo non esistono CDN logo affidabili: niente immagini rotte)
export function Crest({ teamId, size = 44 }) {
  const team = teamById(teamId);
  if (!team) return null;
  return (
    <div
      className="flex items-center justify-center font-black shrink-0 border"
      style={{
        width: size, height: size, borderRadius: '50%',
        background: team.primary, borderColor: team.secondary, color: '#fff',
        fontSize: size * 0.3, textShadow: '0 1px 2px rgba(0,0,0,.6)',
      }}
    >
      <span>{team.short}</span>
    </div>
  );
}

// Chip maglia con i colori ufficiali del bordo
export function JerseyChip({ jersey, children }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-black border-2"
      style={{ background: jersey.color, color: jersey.text, borderColor: 'rgba(255,255,255,.25)' }}
    >
      {children}
    </span>
  );
}

export function Chip({ children, tone = 'slate' }) {
  const tones = {
    slate: 'bg-white/10 text-white/80 border-white/10',
    amber: 'bg-amber-400/15 text-amber-300 border-amber-400/30',
    emerald: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/30',
    sky: 'bg-sky-400/15 text-sky-300 border-sky-400/30',
    rose: 'bg-rose-400/15 text-rose-300 border-rose-400/30',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold ${tones[tone] || tones.slate}`}>
      {children}
    </span>
  );
}

export function Button({ children, onClick, tone = 'primary', disabled, className = '' }) {
  const tones = {
    primary: 'bg-amber-400 text-black hover:bg-amber-300',
    ghost: 'bg-white/10 text-white hover:bg-white/20',
    danger: 'bg-rose-500/90 text-white hover:bg-rose-500',
    green: 'bg-emerald-400 text-black hover:bg-emerald-300',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-2xl px-5 py-3 font-black tap disabled:opacity-40 ${tones[tone] || tones.primary} ${className}`}
    >
      {children}
    </button>
  );
}

export const STAGE_TYPES = {
  piana: { label: 'Pianura', icon: '🏞️', desc: 'Per i velocisti: fuga improbabile, treno in fondo.' },
  collina: { label: 'Colline', icon: '🌄', desc: 'Muro su muro: fuga che può restare fuori.' },
  montagna: { label: 'Montagna', icon: '⛰️', desc: 'Qui si decide il giro: i GC si guardano.' },
  crono: { label: 'Cronometro', icon: '⏱️', desc: 'Solo tu e il cronometro: secondi preziosi.' },
};
