import { useState } from 'react';
import { logoCandidates, teamById } from '../data/teams.js';

// Badge scuderia: prova i candidati logo CDN in sequenza (onError -> prossimo),
// fallback finale = badge ufficiale colorato del team (mai rotto, mai tagliato).
export function Crest({ series, teamId, size = 44 }) {
  const team = teamById(series, teamId);
  const [step, setStep] = useState(0);
  if (!team) return null;
  const candidates = logoCandidates(series, team);
  const imgSize = Math.round(size * 0.9);
  const url = candidates[step];
  return (
    <div
      className="flex items-center justify-center font-black shrink-0 border"
      style={{
        width: size, height: size, borderRadius: Math.max(8, size * 0.28),
        background: team.primary, borderColor: team.secondary, color: '#fff',
        fontSize: size * 0.3, textShadow: '0 1px 2px rgba(0,0,0,.6)',
      }}
    >
      {!url || step >= candidates.length ? (
        <span>{team.short}</span>
      ) : (
        <img
          src={url}
          alt={team.name}
          width={imgSize}
          height={imgSize}
          draggable={false}
          onError={() => setStep((s) => s + 1)}
          style={{ width: imgSize, height: imgSize, objectFit: 'contain' }}
        />
      )}
    </div>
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

export function Trophy({ size = 96, className = '' }) {
  const [broken, setBroken] = useState(false);
  if (broken) return <div className={`anim-pop ${className}`} style={{ fontSize: size * 0.75, lineHeight: 1 }}>🏆</div>;
  return (
    <img
      src="https://a.espncdn.com/i/teamlogos/trophies/500/f1-trophy.png"
      alt="Trofeo"
      width={size}
      height={size}
      draggable={false}
      onError={() => setBroken(true)}
      className={`anim-pop ${className}`}
      style={{ width: size, height: size, objectFit: 'contain' }}
    />
  );
}
