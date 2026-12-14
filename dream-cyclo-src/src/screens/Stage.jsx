import { Button, Chip, Crest, JerseyChip, STAGE_TYPES } from '../components/ui.jsx';
import { RACES } from '../data/races.js';

const TACTICS = {
  risparmia: { label: 'Risparmia', icon: '🛡️', desc: 'Stai in gruppo: recuperi gambe per le tappe chiave.' },
  segue: { label: 'Segui i migliori', icon: '👀', desc: 'Ruota dietro ai GC, pronti a tutto.' },
  attacca: { label: 'Attacca', icon: '⚡', desc: 'Fuga da lontano: costa gambe care, fallisce se sei stanco.' },
  sprinta: { label: 'Sprinta', icon: '🏁', desc: 'Solo in pianura: gioca il volo.' },
  crono: { label: 'Fuori categoria', icon: '⏱️', desc: 'Solo nelle cronometro: martello puro.' },
};

export default function Stage({ career, raceId, raceState, onRide }) {
  const race = RACES[raceId];
  const stage = race.stages[raceState.stageIdx];
  const type = STAGE_TYPES[stage.type];
  const gcSorted = (raceState.gcTable || []).slice().sort((a, b) => a.gcTime - b.gcTime);
  const jerseys = race.jerseys;
  const myRank = gcSorted.findIndex((r) => r.isPlayer) + 1;
  const outOfEight = myRank > 8 && myRank <= gcSorted.length;
  const leaderTime = gcSorted[0]?.gcTime ?? 0; // FIX: variabile 'leader' non esisteva -> crash dalla tappa 2
  const canSprint = stage.type === 'piana';
  const canCrono = stage.type === 'crono';
  const fatigue = raceState.fatigue ?? 0;
  const tactics = ['risparmia', 'segue', 'attacca', 'sprinta', 'crono']
    .filter((t) => (t === 'sprinta' ? canSprint : t === 'crono' ? canCrono : true));

  return (
    <div className="min-h-dvh px-5 py-6 flex flex-col gap-4 max-w-md mx-auto pb-8">
      <div className="text-center">
        <div className="text-xs font-bold uppercase tracking-widest" style={{ color: race.color }}>{race.name}</div>
        <h1 className="text-2xl font-black mt-0.5">Tappa {stage.n} <span className="text-white/40">/ 21</span></h1>
        <p className="text-white/70 text-sm font-bold mt-0.5">{stage.from} → {stage.to}</p>
      </div>

      {/* profilo tappa */}
      <div className="card-glass rounded-3xl p-4">
        <div className="flex items-center gap-3">
          <div className="text-4xl anim-pop">{type.icon}</div>
          <div className="flex-1">
            <div className="font-black">{type.label} · {stage.km} km</div>
            <div className="text-[11px] text-white/50 leading-tight mt-0.5">{type.desc}</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-3">
          <Chip tone="sky">{race.stages.slice(0, raceState.stageIdx).filter((s) => s.type === 'montagna').length} tappe montagna fatte</Chip>
          <Chip>Punti sprint: {raceState.myPoints}</Chip>
          <Chip tone="emerald">KOM: {raceState.myKom}</Chip>
        </div>
        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px] font-bold mb-1">
            <span className="uppercase tracking-wider text-white/40">🔋 Gambe</span>
            <span className={fatigue >= 70 ? 'text-rose-300' : fatigue >= 35 ? 'text-amber-300' : 'text-emerald-300'}>
              {fatigue >= 70 ? 'finite' : fatigue >= 35 ? 'pesanti' : 'fresche'} ({Math.round(fatigue)}%)
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${fatigue >= 70 ? 'bg-rose-400' : fatigue >= 35 ? 'bg-amber-400' : 'bg-emerald-400'}`}
              style={{ width: `${Math.max(3, Math.round(fatigue))}%` }}
            />
          </div>
          {fatigue >= 70 && <p className="text-[10px] text-rose-300/80 mt-1">Le gambe gridano: attaccare ora è un azzardo. Risparmia per recuperare.</p>}
        </div>
      </div>

      {/* GC */}
      {gcSorted.length > 0 && (
        <div className="card-glass rounded-3xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] uppercase font-bold text-white/40">Classifica generale</span>
            <JerseyChip jersey={jerseys.leader}>Maglia leader</JerseyChip>
          </div>
          <div className="space-y-1">
            {gcSorted.slice(0, 8).map((r, i) => (
              <div key={`${r.name}-${i}`} className={`flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm ${r.isPlayer ? 'bg-amber-400/10 border border-amber-400/30' : ''}`}>
                <span className="w-5 text-white/40 font-bold text-xs">{i + 1}</span>
                <Crest teamId={r.teamId} size={22} />
                <span className={`flex-1 truncate font-bold ${r.isPlayer ? 'text-amber-300' : ''}`}>{r.name}{r.isPlayer ? ' (tu)' : ''}</span>
                <span className="text-xs text-white/50 tabular-nums">
                  {i === 0 ? 'leader' : `+${fmtTime(r.gcTime - leaderTime)}`}
                </span>
              </div>
            ))}
            {outOfEight && (
              <div className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm bg-amber-400/10 border border-amber-400/30">
                <span className="w-5 text-white/40 font-bold text-xs">{myRank}</span>
                <Crest teamId={career.teamId} size={22} />
                <span className="flex-1 truncate font-bold text-amber-300">{career.name} (tu)</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* tattiche */}
      <div>
        <div className="text-[11px] uppercase font-bold text-white/40 mb-2 text-center">Come affronti la tappa?</div>
        <div className="grid grid-cols-2 gap-2">
          {tactics.map((t) => {
            const tac = TACTICS[t];
            return (
              <button
                key={t}
                onClick={() => onRide(t)}
                className="card-glass rounded-2xl p-3 text-left tap hover:border-amber-400/50 transition"
              >
                <div className="text-xl">{tac.icon}</div>
                <div className="font-black text-sm">{tac.label}</div>
                <div className="text-[10px] text-white/45 leading-tight">{tac.desc}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function fmtTime(sec) {
  if (sec <= 0) return 'st';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s}s`;
  return `${m}'${String(s).padStart(2, '0')}"`;
}
