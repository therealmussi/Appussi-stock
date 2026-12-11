import { useState } from 'react';
import { Button, Chip, JerseyChip, RaceLogo } from '../components/ui.jsx';
import { RACES, teamById } from '../data/races.js';

export default function RaceIntro({ career, onChoose, onRetire }) {
  const [picked, setPicked] = useState(null);
  const race = picked ? RACES[picked] : null;
  const team = teamById(career.teamId);

  // scelta del giro
  if (!race) {
    return (
      <div className="min-h-dvh px-5 py-8 flex flex-col justify-center gap-5 max-w-md mx-auto">
        <div className="text-center">
          <div className="text-5xl">🏆</div>
          <h1 className="text-2xl font-black mt-1">Scegli il grande giro</h1>
          <p className="text-white/50 text-sm mt-1">
            Stagione {career.age} anni · {team?.name}
          </p>
        </div>
        <div className="space-y-3">
          {Object.values(RACES).map((r) => (
            <button
              key={r.id}
              onClick={() => setPicked(r.id)}
              className="card-glass rounded-3xl p-4 w-full text-left tap"
              style={{ borderColor: `${r.color}55` }}
            >
              <div className="flex items-center gap-3">
                <RaceLogo race={r} height={40} className="max-w-36 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-black text-lg" style={{ color: r.color }}>{r.name}</div>
                  <div className="text-xs text-white/50 leading-tight mt-0.5">{r.desc}</div>
                </div>
                <span className="text-white/30 font-black">›</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {Object.values(r.jerseys).map((j) => (
                  <JerseyChip key={j.name} jersey={j}>{j.name.replace('Maglia ', '')}</JerseyChip>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                <Chip>21 tappe</Chip>
                <Chip>3 settimane</Chip>
              </div>
            </button>
          ))}
        </div>
        <button onClick={onRetire} className="text-xs text-white/30 underline tap">Appendi la bicicletta al chiodo</button>
        <p className="text-[11px] text-white/30 text-center">Developed by Matteo Mussillon</p>
      </div>
    );
  }

  // riepilogo prima di partire
  return (
    <div className="min-h-dvh px-5 py-8 flex flex-col justify-center gap-5 max-w-md mx-auto text-center">
      <RaceLogo race={race} height={64} />
      <h1 className="text-3xl font-black" style={{ color: race.color }}>{race.name}</h1>
      <p className="text-white/50 text-sm">{race.desc}</p>
      <div className="flex flex-wrap gap-1.5 justify-center">
        {Object.values(race.jerseys).map((j) => (
          <JerseyChip key={j.name} jersey={j}>{j.name.replace('Maglia ', '')}</JerseyChip>
        ))}
      </div>
      <div className="card-glass rounded-3xl p-4 text-sm space-y-1.5 text-left">
        <div className="flex justify-between"><span className="text-white/50">Tappe</span><b>21</b></div>
        <div className="flex justify-between"><span className="text-white/50">Km totali</span><b>{race.stages.reduce((s, x) => s + x.km, 0)} km</b></div>
        <div className="flex justify-between"><span className="text-white/50">Tua squadra</span><b>{team?.name}</b></div>
        <div className="flex justify-between"><span className="text-white/50">Rivali GC</span><b>I migliori del mondo</b></div>
      </div>
      <Button onClick={() => onChoose(race.id)} className="w-full">Alla prima tappa 🚩</Button>
      <button onClick={() => setPicked(null)} className="text-xs text-white/30 underline tap">← Cambia gara</button>
    </div>
  );
}
