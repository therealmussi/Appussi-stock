import { Crest, Chip } from './ui.jsx';
import { SPECIALTIES, teamById } from '../data/races.js';

const ATTR_META = [
  { key: 'montagna', label: 'Montagna', color: 'from-emerald-400 to-teal-300' },
  { key: 'sprint', label: 'Sprint', color: 'from-amber-400 to-orange-300' },
  { key: 'crono', label: 'Crono', color: 'from-sky-400 to-cyan-300' },
];

export default function ProfilePanel({ career, onClose }) {
  const spec = SPECIALTIES.find((s) => s.id === career.specialty);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-t-3xl bg-[#10141d] border-t border-x border-white/10 p-5 pb-8 anim-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <Crest teamId={career.teamId} size={44} />
          <div className="min-w-0 flex-1">
            <div className="font-black text-lg truncate">{career.name}</div>
            <div className="text-[11px] text-white/50">
              {career.age} anni · {spec?.label} · {teamById(career.teamId)?.name}
            </div>
          </div>
          <button onClick={onClose} className="rounded-full bg-white/10 w-9 h-9 flex items-center justify-center tap text-white/70">✕</button>
        </div>

        <div className="mt-5 space-y-3">
          {ATTR_META.map(({ key, label, color }, i) => (
            <div key={key}>
              <div className="flex justify-between text-[11px] text-white/60 mb-1">
                <span>{label.toUpperCase()}</span>
                <span className="font-bold text-white text-sm">{career.attrs[key]}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`bar-fill h-full rounded-full bg-gradient-to-r ${color}`}
                  style={{ width: `${career.attrs[key]}%`, transitionDelay: `${i * 0.1}s` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <Chip tone="amber">🏆 {career.trophies.gcWins} grandi giri</Chip>
          <Chip tone="emerald">🏁 {career.trophies.stageWins} tappe</Chip>
          <Chip tone="sky">👑 {career.trophies.leaderJerseys} giorni in maglia</Chip>
        </div>
      </div>
    </div>
  );
}
