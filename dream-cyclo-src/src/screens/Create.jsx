import { useState } from 'react';
import { Button, Chip, Crest } from '../components/ui.jsx';
import { SPECIALTIES, TEAMS } from '../data/races.js';

export default function Create({ onStart }) {
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('climber');
  const [teamId, setTeamId] = useState(null);

  return (
    <div className="min-h-dvh px-5 py-8 gap-5 flex flex-col justify-center max-w-md mx-auto pb-10">
      <div className="text-center">
        <div className="text-5xl">🚴</div>
        <h1 className="text-2xl font-black mt-1">Il tuo ciclista</h1>
        <p className="text-white/50 text-sm mt-1">Scegli chi sei: ogni specialità corre in modo diverso.</p>
      </div>

      <div className="card-glass rounded-3xl p-5 w-full space-y-5">
        <div>
          <label className="text-[11px] uppercase text-white/40 font-bold">Nome</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={18}
            placeholder="Il tuo nome"
            className="mt-1 w-full rounded-xl bg-black/40 border border-white/10 px-4 py-3 outline-none focus:border-amber-400/60 font-bold"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase text-white/40 font-bold">Specialità</label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {SPECIALTIES.map((s) => (
              <button
                key={s.id}
                onClick={() => setSpecialty(s.id)}
                className={`rounded-2xl border p-3 text-left tap transition ${specialty === s.id ? 'border-amber-400/70 bg-amber-400/10' : 'border-white/10 bg-black/30'}`}
              >
                <div className="text-xl">{s.icon}</div>
                <div className="font-black text-sm mt-0.5">{s.label}</div>
                <div className="text-[10px] text-white/45 leading-tight mt-0.5">{s.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[11px] uppercase text-white/40 font-bold">Team WorldTour</label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {TEAMS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTeamId(t.id)}
                className={`flex flex-col items-center gap-1 rounded-2xl border p-2 tap transition ${teamId === t.id ? 'border-amber-400/70 bg-amber-400/10' : 'border-white/10 bg-black/30'}`}
              >
                <Crest teamId={t.id} size={34} />
                <span className="text-[9px] font-bold text-white/70 truncate w-full text-center">{t.short}</span>
              </button>
            ))}
          </div>
          <p className="text-[10px] text-white/35 mt-2">Un team più forte ti protegge di più in corsa.</p>
        </div>
      </div>

      <Button onClick={() => onStart({ name, specialty, teamId })} disabled={!teamId} className="w-full">
        Vai ai grandi giri 🏆
      </Button>
      {!teamId && <p className="text-center text-xs text-white/40 -mt-3">Scegli un team per continuare</p>}
    </div>
  );
}
