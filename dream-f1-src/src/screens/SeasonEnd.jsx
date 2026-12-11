import { Button, Chip } from '../components/ui.jsx';
import { PROGRAMS } from '../data/events.js';

export default function SeasonEnd({ career, season, dev, onDone }) {
  return (
    <div className="min-h-dvh px-5 py-8 gap-5 flex flex-col items-center justify-center max-w-md mx-auto text-center">
      <div className="anim-pop text-6xl">{season.title ? '👑' : '🗓️'}</div>
      <div>
        <h1 className="text-2xl font-black">Fine stagione {season.series}</h1>
        <p className="text-white/50 text-sm mt-1">{career.age} anni · Reputazione {Math.round(career.reputation)} · {career.money.toFixed(1)}M€</p>
      </div>

      {dev && (
        <div className="card-glass rounded-2xl p-4 w-full anim-slide">
          <div className="text-sm text-white/60">Programma invernale completato</div>
          <div className={`font-black text-lg ${dev.delta >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
            Skill {dev.delta >= 0 ? '+' : ''}{dev.delta} → {career.skill}
          </div>
        </div>
      )}

      <div className="card-glass rounded-2xl p-5 w-full space-y-3 text-left">
        <div className="text-[11px] uppercase text-white/40 font-bold">Programma invernale</div>
        {PROGRAMS.map((p) => (
          <button
            key={p.id}
            onClick={() => onDone(p.id)}
            className="card-glass rounded-2xl p-4 w-full text-left tap hover:border-amber-400/40"
          >
            <div className="flex items-center gap-2 font-black">
              <span className="text-xl">{p.icon}</span> {p.label}
            </div>
            <div className="text-xs text-white/50 mt-1">{p.desc}</div>
          </button>
        ))}
      </div>
      <Chip tone="slate">Età attuale {career.age} · ti aspetta il mercato</Chip>
    </div>
  );
}
