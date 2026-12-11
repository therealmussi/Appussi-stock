import { useEffect, useState } from 'react';
import { Crest, Button, Chip } from '../components/ui.jsx';
import { teamById } from '../data/teams.js';

export default function SeasonSim({ career, onDone }) {
  const team = teamById(career.series, career.teamId);
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (phase >= 4) { onDone(); return; }
    const t = setTimeout(() => setPhase((p) => p + 1), 420);
    return () => clearTimeout(t);
  }, [phase]);

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-5 gap-6 max-w-md mx-auto text-center">
      <Crest series={career.series} teamId={career.teamId} size={72} />
      <h1 className="text-2xl font-black">{team.name}</h1>
      <p className="text-white/50">{career.series} · stagione {career.age} anni</p>
      <div className="flex flex-wrap gap-2 justify-center anim-pop">
        {phase >= 1 && <Chip tone="sky">🔢 Setup e telemetria</Chip>}
        {phase >= 2 && <Chip tone="amber">🛞 Qualifiche</Chip>}
        {phase >= 3 && <Chip tone="emerald">🏁 Gare in corso...</Chip>}
      </div>
      <Button onClick={() => setPhase(4)} tone="ghost" className="mt-6 !py-2 !text-xs">Salta →</Button>
    </div>
  );
}
