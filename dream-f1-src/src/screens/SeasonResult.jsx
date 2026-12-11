import { Crest, Button, Chip } from '../components/ui.jsx';
import { teamById, SERIES } from '../data/teams.js';

const posTone = (pos) => (pos === 1 ? 'emerald' : pos <= 3 ? 'amber' : pos <= 10 ? 'sky' : 'slate');

export default function SeasonResult({ career, season, onContinue }) {
  const team = teamById(season.series, season.teamId);
  const champ = season.title;

  return (
    <div className="min-h-dvh px-5 py-8 gap-4 flex flex-col max-w-md mx-auto">
      <div className="text-center anim-pop">
        <Crest series={season.series} teamId={season.teamId} size={56} />
        <h1 className="text-2xl font-black mt-2">
          {champ ? '🏆 CAMPIONE!' : `Stagione ${season.series} — ${team.name}`}
        </h1>
        <p className="text-white/50 text-sm">
          P{season.playerPos} nel campionato · {season.playerPoints} punti · {season.rounds} GP a {season.age} anni
        </p>
        <div className="flex flex-wrap gap-2 justify-center mt-3">
          <Chip tone="emerald">{season.wins} vittorie</Chip>
          <Chip tone="amber">{season.podiums} podi</Chip>
          <Chip tone="sky">{season.poles} pole</Chip>
          {season.dnfs > 0 && <Chip tone="rose">{season.dnfs} ritiri</Chip>}
        </div>
      </div>

      <div className="card-glass rounded-2xl p-4">
        <div className="text-[11px] uppercase text-white/40 font-bold mb-2">Stagione gara per gara</div>
        <div className="space-y-1 max-h-72 overflow-y-auto">
          {season.results.map((r) => (
            <div key={r.round} className="flex items-center gap-2 text-sm border-b border-white/5 pb-1">
              <span className="text-white/30 w-5 text-xs">{r.round}</span>
              <span className="flex-1 truncate text-white/80">{r.name}</span>
              <span className="text-white/35 text-xs">Q{r.quali}</span>
              {r.dnf ? (
                <span className="w-14 text-right text-rose-400 font-bold text-xs">DNF</span>
              ) : (
                <span className={`w-14 text-right font-black text-xs text-${posTone(r.pos)}-300`}>
                  P{r.pos}
                </span>
              )}
              <span className="w-10 text-right text-white/50 text-xs">{r.points > 0 ? `+${r.points}` : ''}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card-glass rounded-2xl p-4">
        <div className="text-[11px] uppercase text-white/40 font-bold mb-2">Classifica piloti</div>
        <div className="space-y-1">
          {season.standings.map((r) => (
            <div key={r.name} className={`flex items-center gap-2 text-sm rounded-lg px-2 py-1 ${r.isPlayer ? 'bg-amber-400/15 font-black' : ''}`}>
              <span className="w-6 text-white/40 text-xs">{r.pos}</span>
              <Crest series={season.series} teamId={r.teamId} size={18} />
              <span className="flex-1 truncate">{r.name}{r.isPlayer ? ' (tu)' : ''}</span>
              <span className="text-white/60 text-xs">{r.points} pt</span>
            </div>
          ))}
          {!season.standings.some((r) => r.isPlayer) && (
            <div className="text-white/40 text-xs px-2 pt-1">La tua posizione: P{season.playerPos} con {season.playerPoints} punti</div>
          )}
        </div>
      </div>

      {season.events?.length > 0 && (
        <div className="card-glass rounded-2xl p-4">
          <div className="text-[11px] uppercase text-white/40 font-bold mb-2">Momenti salienti</div>
          <div className="space-y-2">
            {season.events.map((e, i) => (
              <div key={i} className="text-sm text-white/80 flex gap-2">
                <span>{e.tone === 'rose' ? '💥' : e.tone === 'emerald' ? '✅' : e.tone === 'amber' ? '⭐' : '📺'}</span>
                <span>{e.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <Button onClick={onContinue} className="w-full">Fine stagione →</Button>
    </div>
  );
}
