import { Crest, Chip } from '../components/ui.jsx';
import { teamTier } from '../data/teams.js';

export default function FaSpin({ offers, onDone }) {
  return (
    <div className="min-h-dvh px-5 py-8 max-w-md mx-auto flex flex-col items-center gap-5">
      <div className="text-center">
        <div className="text-[11px] uppercase tracking-widest text-white/40">Contrat expiré</div>
        <h1 className="text-3xl font-black">Agence libre</h1>
        <p className="text-white/50 text-sm mt-1 max-w-xs">Le téléphone de l’agent sonne : choisis où signer.</p>
      </div>

      <div className="w-full space-y-2">
        {offers.map((o, i) => {
          const tier = teamTier(o.team.rating);
          return (
            <button
              key={i}
              onClick={() => onDone(i)}
              className="w-full card-glass rounded-2xl p-3 flex items-center gap-3 anim-slide text-left tap active:scale-[0.98]"
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              <Crest teamId={o.team.id} size={38} />
              <div className="flex-1">
                <div className="font-bold text-sm">{o.stay ? 'Re-signer avec ton équipe' : `${o.team.city} ${o.team.name}`}</div>
                <div className="text-[11px] text-white/50">{o.role} · {o.years} ans</div>
              </div>
              <div className="text-right">
                <Chip tone={tier.tone}>{o.team.rating} {tier.label}</Chip>
                <div className="text-[10px] text-amber-300 font-bold mt-1">SIGNER ✍️</div>
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-white/30 text-[11px] text-center">Touche une offre pour l’accepter</p>
    </div>
  );
}
