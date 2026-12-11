import { Button, Chip } from '../components/ui.jsx';
import { RACES } from '../data/races.js';
import { careerVerdict } from '../engine/simulationEngine.js';

export default function Career({ career, summary, onRestart }) {
  const verdict = careerVerdict(summary.trophies, summary.years, summary.bestPos);
  const t = summary.trophies;
  const toneClass = { emerald: 'text-emerald-300', sky: 'text-sky-300', amber: 'text-amber-300', slate: 'text-white/80' }[verdict.tone] || 'text-white/80';

  return (
    <div className="min-h-dvh px-5 py-8 flex flex-col gap-4 max-w-md mx-auto pb-10">
      <div className="text-center">
        <div className="text-5xl anim-pop">{verdict.icon}</div>
        <h1 className={`text-2xl font-black mt-1 ${toneClass}`}>{verdict.title}</h1>
        <p className="text-white/60 text-sm mt-1">{verdict.text}</p>
        <div className="text-[11px] text-white/40 mt-1">{career.name} · ritirato a {career.age} anni</div>
      </div>

      <div className="card-glass rounded-3xl p-4 text-center">
        <div className="text-[11px] uppercase text-white/40 font-bold">Career Score</div>
        <div className="text-5xl font-black shimmer-text">{summary.score}</div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <TrophyBox icon="🏆" value={t.gcWins} label="Giri vinti" />
        <TrophyBox icon="🥇" value={t.podiums} label="Podi" />
        <TrophyBox icon="🏁" value={t.stageWins} label="Tappe" />
        <TrophyBox icon="👑" value={t.leaderJerseys} label="Giorni in maglia" />
        <TrophyBox icon="🚴" value={t.raceDays} label="Giorni di gara" />
        <TrophyBox icon="📅" value={summary.years} label="Stagioni" />
      </div>

      <div className="card-glass rounded-3xl p-4">
        <div className="text-[11px] uppercase font-bold text-white/40 mb-2">Carriera, stagione per stagione</div>
        <div className="space-y-2">
          {career.seasons.map((s, i) => {
            const race = RACES[s.raceId];
            return (
              <div key={i} className="rounded-2xl bg-black/30 p-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{race?.icon}</span>
                  <span className="font-black text-sm flex-1" style={{ color: race?.color }}>{s.raceName}</span>
                  <Chip tone={s.gcPos === 1 ? 'amber' : s.gcPos <= 3 ? 'emerald' : 'slate'}>
                    {s.gcPos === 1 ? '🏆 Vinto' : `${s.gcPos}°`}
                  </Chip>
                </div>
                <div className="text-[11px] text-white/50 mt-1">
                  {s.age} anni · {s.stageWins} tappe vinte · {s.daysInYellow} giorni in maglia · {s.myPoints} pt sprint · {s.myKom} pt scalatori
                </div>
                <div className="text-[10px] text-white/35 mt-0.5">Vincitore: {s.gcWinner}</div>
              </div>
            );
          })}
        </div>
      </div>

      <Button onClick={onRestart} className="w-full">Torna alla home 🚴</Button>
      <p className="text-[11px] text-white/30 text-center">Developed by Matteo Mussillon</p>
    </div>
  );
}

function TrophyBox({ icon, value, label }) {
  return (
    <div className="card-glass rounded-2xl p-2.5 text-center">
      <div className="text-lg">{icon}</div>
      <div className="text-xl font-black">{value}</div>
      <div className="text-[9px] text-white/50 leading-tight">{label}</div>
    </div>
  );
}
