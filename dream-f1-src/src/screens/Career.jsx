import { Crest, Button, Chip } from '../components/ui.jsx';
import { teamById, SERIES } from '../data/teams.js';
import { careerVerdict, careerScore } from '../data/events.js';

export default function Career({ career, summary, onRestart }) {
  const verdict = careerVerdict(summary.trophies, summary.years, summary.bestPos);
  const score = careerScore(summary.trophies, summary.years, summary.bestSeries);

  return (
    <div className="min-h-dvh px-5 py-8 gap-4 flex flex-col max-w-md mx-auto">
      <div className="text-center anim-pop">
        <div className="text-6xl">{verdict.icon}</div>
        <h1 className={`text-2xl font-black mt-2 ${verdict.tone === 'emerald' ? 'text-emerald-300' : verdict.tone === 'sky' ? 'text-sky-300' : verdict.tone === 'amber' ? 'text-amber-300' : 'text-white/80'}`}>
          {verdict.title}
        </h1>
        <p className="text-white/60 text-sm mt-2 px-2">{verdict.text}</p>
        <div className="flex flex-wrap gap-2 justify-center mt-3">
          <Chip tone="amber">Career Score {score}</Chip>
          <Chip tone="sky">{summary.years} stagioni</Chip>
          <Chip tone="slate">Miglior {summary.bestSeries}</Chip>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          ['Titoli F1', summary.trophies.f1Title], ['Titoli F2', summary.trophies.f2Title], ['Titoli F3', summary.trophies.f3Title],
          ['Vittorie', summary.trophies.wins], ['Podi', summary.trophies.podiums], ['Pole', summary.trophies.poles],
        ].map(([label, v]) => (
          <div key={label} className="card-glass rounded-2xl p-3 text-center">
            <div className="text-white/40 text-[10px] uppercase">{label}</div>
            <div className="font-black text-lg">{v}</div>
          </div>
        ))}
      </div>

      <div className="card-glass rounded-2xl p-4">
        <div className="text-[11px] uppercase text-white/40 font-bold mb-2">Stagione per stagione</div>
        <div className="space-y-1.5">
          {career.seasons.map((s, i) => (
            <div key={i} className="flex items-center gap-2 text-sm border-b border-white/5 pb-1">
              <span className="text-white/30 w-6 text-xs">{i + 1}.</span>
              <Crest series={s.series} teamId={s.teamId} size={18} />
              <span className="w-8 text-white/50 text-xs">{s.series}</span>
              <span className="flex-1 truncate text-white/70 text-xs">
                {teamById(s.series, s.teamId)?.name}
              </span>
              {s.title && <span title="Campione">🏆</span>}
              <span className="font-black text-xs w-9 text-right">P{s.playerPos}</span>
              <span className="text-white/40 text-[10px] w-14 text-right">{s.wins}V {s.podiums}P</span>
            </div>
          ))}
        </div>
      </div>

      <Button onClick={onRestart} tone="ghost" className="w-full">🏠 Torna al menu</Button>
      <p className="text-[11px] text-white/30 text-center">Developed by Matteo Mussillon</p>
    </div>
  );
}
