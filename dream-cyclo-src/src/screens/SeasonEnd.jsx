import { useState } from 'react';
import { Button, Chip, Crest } from '../components/ui.jsx';
import { PROGRAMS } from '../data/events.js';
import { teamById } from '../data/races.js';

export default function SeasonEnd({ career, season, dev, autoRetire, onDone, onRetire }) {
  const [program, setProgram] = useState('montagna');
  const team = teamById(career.teamId);

  return (
    <div className="min-h-dvh px-5 py-8 flex flex-col justify-center gap-5 max-w-md mx-auto pb-10">
      <div className="text-center">
        <div className="text-5xl anim-pop">🛏️</div>
        <h1 className="text-2xl font-black mt-1">Fine stagione</h1>
        <p className="text-white/50 text-sm mt-1">
          {season.raceName} chiusa al {season.gcPos}° posto · {career.age} anni
        </p>
        {dev && (
          <p className="text-xs mt-1 font-bold text-emerald-300">
            Forma: {dev.delta >= 0 ? `+${dev.delta}` : dev.delta} attributi
          </p>
        )}
      </div>

      {autoRetire ? (
        <div className="card-glass rounded-3xl p-4 text-center">
          <p className="text-sm text-white/70">
            🎤 Il corpo dice basta: le gambe non rispondono più come una volta. È ora di salutare il
            peloton.
          </p>
        </div>
      ) : (
        <div className="card-glass rounded-3xl p-5 space-y-4">
          <div>
            <div className="text-[11px] uppercase text-white/40 font-bold">Programma invernale</div>
            <div className="mt-2 space-y-2">
              {PROGRAMS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setProgram(p.id)}
                  className={`w-full rounded-2xl border p-3 text-left tap transition ${program === p.id ? 'border-amber-400/70 bg-amber-400/10' : 'border-white/10 bg-black/30'}`}
                >
                  <div className="font-black text-sm">{p.icon} {p.label}</div>
                  <div className="text-[10px] text-white/45">{p.desc}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-black/30 p-3 text-sm">
            <div className="flex justify-between"><span className="text-white/50">Squadra</span><b>{team?.name}</b></div>
            <div className="flex justify-between"><span className="text-white/50">Prossima stagione</span><b>{career.age + 1} anni</b></div>
          </div>
        </div>
      )}

      {autoRetire ? (
        <Button onClick={onRetire} className="w-full">Guarda la carriera 📜</Button>
      ) : (
        <>
          <Button onClick={() => onDone(program)} className="w-full">
            {career.age + 1 >= 38 ? 'Ultima stagione 💥' : 'Parti per la nuova stagione →'}
          </Button>
          <button onClick={onRetire} className="text-xs text-white/30 underline tap text-center">Ritirati adesso</button>
        </>
      )}
    </div>
  );
}
