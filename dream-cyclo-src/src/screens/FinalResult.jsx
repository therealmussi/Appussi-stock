import { Button, Chip, Crest, JerseyChip } from '../components/ui.jsx';
import { RACES } from '../data/races.js';

export default function FinalResult({ career, raceId, season, onContinue }) {
  const race = RACES[raceId];
  const won = season.gcPos === 1;
  const podium = season.gcPos <= 3;

  return (
    <div className="min-h-dvh px-5 py-6 flex flex-col gap-4 max-w-md mx-auto pb-8 text-center">
      <div className="anim-pop text-6xl">{race.icon}</div>
      <div>
        <h1 className="text-xs font-bold uppercase tracking-widest" style={{ color: race.color }}>{race.name}</h1>
        {won ? (
          <h2 className="text-3xl font-black text-amber-300 mt-1">HAI VINTO IL GIRO! 👑</h2>
        ) : (
          <h2 className="text-3xl font-black mt-1">{season.gcPos}° posto in generale</h2>
        )}
        <p className="text-white/60 text-sm mt-1">
          {won
            ? 'Tre settimane di dolore regate in un solo nome: il tuo.'
            : podium
              ? `Sul podio: solo ${season.gcWinner} davanti. La prossima volta è tua.`
              : `Vince ${season.gcWinner}. Tu chiudi a ${season.gcPos}°: impara e riparti.`}
        </p>
      </div>

      <div className="flex justify-center">
        <JerseyChip jersey={race.jerseys.leader}>{won ? 'Maglia finale tua' : `Vincitore: ${season.gcWinner}`}</JerseyChip>
      </div>

      {/* statistiche della tua gara */}
      <div className="grid grid-cols-2 gap-2">
        <StatBox icon="🏁" value={season.stageWins} label="Tappe vinte" />
        <StatBox icon="👑" value={season.daysInYellow} label="Giorni in maglia" />
        <StatBox icon="⚡" value={season.myPoints} label="Pti classifica a punti" />
        <StatBox icon="⛰️" value={season.myKom} label="Pti scalatori" />
      </div>

      {/* GC finale */}
      <div className="card-glass rounded-3xl p-4 text-left">
        <div className="text-[11px] uppercase font-bold text-white/40 mb-2">Classifica finale — top 10</div>
        <div className="space-y-1">
          {season.finalGc.map((r, i) => (
            <div key={`${r.name}-${i}`} className={`flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm ${r.isPlayer ? 'bg-amber-400/10 border border-amber-400/30' : ''}`}>
              <span className="w-6 text-white/40 font-bold text-xs">{i + 1}°</span>
              <Crest teamId={r.teamId} size={22} />
              <span className={`flex-1 truncate font-bold ${r.isPlayer ? 'text-amber-300' : ''}`}>{r.name}{r.isPlayer ? ' (tu)' : ''}</span>
              <span className="text-xs text-white/50 tabular-nums">
                {i === 0 ? '---' : `+${fmtTime(r.gcTime - season.finalGc[0].gcTime)}`}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 justify-center">
        <Chip tone="amber">{career.age} anni</Chip>
        <Chip>Specialità: {career.specialty}</Chip>
      </div>

      <Button onClick={onContinue} className="w-full" tone={won ? 'primary' : 'ghost'}>
        {won ? 'Festeggia e riposa 🍾' : 'Chiudi la stagione →'}
      </Button>
    </div>
  );
}

function StatBox({ icon, value, label }) {
  return (
    <div className="card-glass rounded-2xl p-3">
      <div className="text-xl">{icon}</div>
      <div className="text-2xl font-black">{value}</div>
      <div className="text-[10px] text-white/50 leading-tight">{label}</div>
    </div>
  );
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s}s`;
  return `${m}'${String(s).padStart(2, '0')}"`;
}
