import { OFFSEASON_PROGRAMS } from '../data/events.js';
import { Chip } from '../components/ui.jsx';

export default function OffseasonChoice({ career, onDone }) {
  return (
    <div className="min-h-dvh px-5 py-8 max-w-md mx-auto flex flex-col items-center gap-5">
      <div className="text-center">
        <div className="text-[11px] uppercase tracking-widest text-white/40">Offseason</div>
        <h1 className="text-3xl font-black">Comment vas-tu la passer ?</h1>
        <p className="text-white/50 text-sm mt-1 max-w-xs">{career.name}, {career.age} — ton choix façonne ta progression la saison prochaine.</p>
      </div>

      <div className="w-full space-y-2">
        {OFFSEASON_PROGRAMS.map((p, i) => (
          <button
            key={p.id}
            onClick={() => onDone(p.id)}
            className="w-full card-glass rounded-2xl p-4 flex items-start gap-3 text-left tap active:scale-[0.98] anim-slide"
            style={{ animationDelay: `${i * 0.15}s` }}
          >
            <span className="text-3xl">{p.icon}</span>
            <div className="flex-1">
              <div className="font-bold text-sm">{p.label}</div>
              <div className="text-[11px] text-white/50 mt-0.5 leading-snug">{p.desc}</div>
              <Chip tone={p.tone} className="mt-2">{p.effect}</Chip>
            </div>
          </button>
        ))}
      </div>

      <p className="text-white/30 text-[11px] text-center">Touche un programme pour confirmer</p>
    </div>
  );
}
