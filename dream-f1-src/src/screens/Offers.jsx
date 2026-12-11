import { Crest, Button, Chip } from '../components/ui.jsx';
import { teamById, seatPrice, f1Salary } from '../data/teams.js';

export default function Offers({ career, offers, onChoose, title = 'Offerte di sedile', allowRetire }) {
  return (
    <div className="min-h-dvh px-5 py-8 gap-5 flex flex-col max-w-md mx-auto">
      <div className="text-center anim-pop">
        <div className="text-5xl">📞</div>
        <h1 className="text-2xl font-black mt-1">{title}</h1>
        <p className="text-white/50 text-sm mt-1">
          {career.series} · Skill {career.skill} · Reputazione {Math.round(career.reputation)} ·{' '}
          <span className="text-emerald-300 font-bold">{career.money.toFixed(1)}M€</span>
        </p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto">
        {offers.map((o) => {
          const t = teamById(career.series, o.teamId);
          const unaffordable = !o.renew && o.kind !== 'f1' && o.price > career.money + 0.001;
          return (
            <div key={o.teamId} className={`card-glass rounded-2xl p-4 anim-slide ${o.renew ? 'border-emerald-400/40' : ''}`}>
              <div className="flex items-center gap-3">
                <Crest series={career.series} teamId={t.id} size={44} />
                <div className="min-w-0 flex-1">
                  <div className="font-black truncate">{t.name}</div>
                  <div className="text-[11px] text-white/50">
                    Vettura {t.rating} · {o.kind === 'f1' ? `stipendio ${o.salary}M€/anno` : o.renew ? 'contratto in scadenza: rinnovo' : `sedile ${o.price}M€`}
                  </div>
                </div>
                {o.renew && <Chip tone="emerald">Rinnovo</Chip>}
                {unaffordable && <Chip tone="rose">Troppo caro</Chip>}
              </div>
              <Button
                onClick={() => onChoose(o)}
                disabled={unaffordable}
                tone={o.renew ? 'green' : unaffordable ? 'ghost' : t.rating >= 85 ? 'primary' : 'ghost'}
                className="w-full mt-3 !py-2.5 !text-sm"
              >
                {o.renew ? `Rimani da ${t.short}` : `Firma per ${t.short}`}
              </Button>
            </div>
          );
        })}
      </div>

      {allowRetire && (
        <button onClick={() => onChoose({ retire: true })} className="text-white/40 text-sm underline tap pb-2">
          🎤 Annuncia il ritiro
        </button>
      )}
    </div>
  );
}
