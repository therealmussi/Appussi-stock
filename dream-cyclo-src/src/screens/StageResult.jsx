import { Button, Chip, Crest, JerseyChip, STAGE_TYPES } from '../components/ui.jsx';
import { RACES } from '../data/races.js';

export default function StageResult({ career, raceId, result, raceState, onContinue }) {
  const race = RACES[raceId];
  const stage = result.stage;
  const type = STAGE_TYPES[stage.type];
  const won = result.stageWin;
  const inJersey = !won && result.leaderIsPlayer;

  return (
    <div className="min-h-dvh px-5 py-6 flex flex-col gap-4 max-w-md mx-auto pb-8 text-center">
      <div>
        <div className="text-xs font-bold uppercase tracking-widest" style={{ color: race.color }}>
          {race.name} · Tappa {stage.n} · {type.label}
        </div>
        <p className="text-white/50 text-xs">{stage.from} → {stage.to} · {stage.km} km</p>
      </div>

      {/* posizione tappa */}
      <div className="anim-pop">
        {won ? (
          <>
            <div className="text-7xl">🎉</div>
            <h1 className="text-3xl font-black text-amber-300 mt-1">TAPPA VINTA!</h1>
            <p className="text-white/60 text-sm mt-1">Braccia al cielo, il gruppo è distrutto.</p>
          </>
        ) : (
          <>
            <div className="text-6xl">{posIcon(result.stagePos)}</div>
            <h1 className={`text-3xl font-black mt-1 ${result.stagePos <= 3 ? 'text-emerald-300' : ''}`}>
              {ordinal(result.stagePos)} della tappa
            </h1>
            <p className="text-white/60 text-sm mt-1">
              {result.myTime <= 0 ? 'Nel gruppo dei migliori: stesso tempo.' : `Stacco di ${fmtTime(result.myTime)} dal vincitore.`}
            </p>
          </>
        )}
        {inJersey && (
          <div className="mt-2 flex justify-center">
            <JerseyChip jersey={race.jerseys.leader}>👑 Sei il leader della generale!</JerseyChip>
          </div>
        )}
      </div>

      {/* eventi */}
      {result.events.length > 0 && (
        <div className="card-glass rounded-2xl p-3 text-left">
          {result.events.map((e, i) => (
            <p key={i} className="text-xs text-white/60 italic">💬 {e}</p>
          ))}
        </div>
      )}

      {/* classifica tappa */}
      <div className="card-glass rounded-3xl p-4 text-left">
        <div className="text-[11px] uppercase font-bold text-white/40 mb-2">Arrivo tappa — top 8</div>
        <div className="space-y-1">
          {result.results.map((r, i) => (
            <div key={`${r.name}-${i}`} className={`flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm ${r.isPlayer ? 'bg-amber-400/10 border border-amber-400/30' : ''}`}>
              <span className="w-5 text-white/40 font-bold text-xs">{i + 1}</span>
              <Crest teamId={r.teamId} size={22} />
              <span className={`flex-1 truncate font-bold ${r.isPlayer ? 'text-amber-300' : ''}`}>{r.name}{r.isPlayer ? ' (tu)' : ''}</span>
            </div>
          ))}
        </div>
      </div>

      {/* GC aggiornata */}
      <div className="card-glass rounded-3xl p-4 text-left">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] uppercase font-bold text-white/40">Generale</span>
          <JerseyChip jersey={race.jerseys.leader}>{result.leader}</JerseyChip>
        </div>
        <div className="space-y-1">
          {result.gcTop.map((r, i) => (
            <div key={`${r.name}-${i}`} className={`flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm ${r.isPlayer ? 'bg-amber-400/10 border border-amber-400/30' : ''}`}>
              <span className="w-5 text-white/40 font-bold text-xs">{i + 1}</span>
              <Crest teamId={r.teamId} size={22} />
              <span className={`flex-1 truncate font-bold ${r.isPlayer ? 'text-amber-300' : ''}`}>{r.name}{r.isPlayer ? ' (tu)' : ''}</span>
              <span className="text-xs text-white/50 tabular-nums">
                {i === 0 ? 'leader' : `+${fmtTime(r.gcTime - result.gcTop[0].gcTime)}`}
              </span>
            </div>
          ))}
        </div>
        {result.myGcRank > 8 && (
          <div className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm bg-amber-400/10 border border-amber-400/30 mt-1">
            <span className="w-5 text-white/40 font-bold text-xs">{result.myGcRank}</span>
            <Crest teamId={career.teamId} size={22} />
            <span className="flex-1 truncate font-bold text-amber-300">{career.name} (tu)</span>
          </div>
        )}
      </div>

      {/* le tue maglie secondarie */}
      <div className="flex flex-wrap gap-2 justify-center">
        <Chip tone="sky">{race.jerseys.points.name}: {result.myPoints} pt</Chip>
        <Chip tone="emerald">{race.jerseys.kom.name}: {result.myKom} pt</Chip>
      </div>

      <Button onClick={onContinue} className="w-full">
        {result.finished ? 'Arrivo finale 🏁' : 'Prossima tappa →'}
      </Button>
    </div>
  );
}

function posIcon(pos) {
  if (pos === 2) return '🥈';
  if (pos === 3) return '🥉';
  return `✅`;
}

function ordinal(pos) {
  return `${pos}°`;
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s}s`;
  return `${m}'${String(s).padStart(2, '0')}"`;
}
