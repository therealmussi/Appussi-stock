import { useState } from 'react';
import { Button, Chip } from '../components/ui.jsx';
import { TALENT_LABELS, BUDGET_LABELS } from '../data/events.js';

export default function Create({ onStart }) {
  const [name, setName] = useState('');
  const [talent, setTalent] = useState(3);
  const [budget, setBudget] = useState(3);

  const age = Math.min(19, Math.max(16, 21 - talent - (budget >= 4 ? 1 : 0)));
  const series = talent >= 4 ? 'Formula 2' : 'Formula 3';

  return (
    <div className="min-h-dvh px-5 py-8 gap-5 flex flex-col items-center justify-center max-w-md mx-auto">
      <div className="text-center">
        <div className="text-5xl">🏁</div>
        <h1 className="text-2xl font-black mt-1">La tua carriera</h1>
        <p className="text-white/50 text-sm mt-1">Quanto sei forte e quanto hai soldi decide l'età e i sedili.</p>
      </div>

      <div className="card-glass rounded-3xl p-5 w-full space-y-5">
        <div>
          <label className="text-[11px] uppercase text-white/40 font-bold">Nome pilota</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={18}
            placeholder="Il tuo nome"
            className="mt-1 w-full rounded-xl bg-black/40 border border-white/10 px-4 py-3 outline-none focus:border-amber-400/60 font-bold"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase text-white/40 font-bold">Talento</label>
          <div className="mt-2 flex gap-1.5">
            {[1, 2, 3, 4, 5].map((t) => (
              <button
                key={t}
                onClick={() => setTalent(t)}
                className={`flex-1 rounded-xl py-2 text-lg tap ${t <= talent ? 'opacity-100' : 'opacity-30'}`}
              >
                ⭐
              </button>
            ))}
          </div>
          <div className="text-xs text-amber-300 font-bold mt-1">{TALENT_LABELS[talent]}</div>
        </div>

        <div>
          <label className="text-[11px] uppercase text-white/40 font-bold">Budget familiare</label>
          <div className="mt-2 flex gap-1.5">
            {[1, 2, 3, 4, 5].map((b) => (
              <button
                key={b}
                onClick={() => setBudget(b)}
                className={`flex-1 rounded-xl py-2 text-lg tap ${b <= budget ? 'opacity-100' : 'opacity-30'}`}
              >
                💰
              </button>
            ))}
          </div>
          <div className="text-xs text-emerald-300 font-bold mt-1">{BUDGET_LABELS[budget]}</div>
        </div>

        <div className="rounded-2xl bg-black/30 p-3 text-sm space-y-1">
          <div className="flex justify-between"><span className="text-white/50">Inizio a</span><b>{age} anni</b></div>
          <div className="flex justify-between"><span className="text-white/50">Prima categoria</span><b>{series}</b></div>
        </div>
      </div>

      <Button onClick={() => onStart({ name, talent, budget })} className="w-full">Trova un sedile 📞</Button>
    </div>
  );
}
