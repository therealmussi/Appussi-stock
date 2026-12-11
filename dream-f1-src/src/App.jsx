import { useState } from 'react';
import { useGame } from './store/useGame.js';
import Burst from './components/Burst.jsx';
import ProfilePanel from './components/ProfilePanel.jsx';
import { Crest, Chip } from './components/ui.jsx';
import { teamById } from './data/teams.js';
import { careerSummary } from './engine/simulationEngine.js';
import { GAME } from './data/events.js';
import Home from './screens/Home.jsx';
import Create from './screens/Create.jsx';
import Offers from './screens/Offers.jsx';
import SeasonSim from './screens/SeasonSim.jsx';
import SeasonResult from './screens/SeasonResult.jsx';
import SeasonEnd from './screens/SeasonEnd.jsx';
import Career from './screens/Career.jsx';

export default function App() {
  const [state, dispatch] = useGame();
  const { screen, career, fx } = state;

  const view = gameRouter(state, dispatch);
  const isGameScreen = !['home', 'create', 'createOffers', 'career'].includes(screen);

  return (
    <div className="min-h-dvh bg-[#0a0d14] bg-[radial-gradient(ellipse_at_top,rgba(255,135,0,0.08),transparent_55%)]">
      {isGameScreen && career && <Hud career={career} />}
      <div key={screen} className="anim-slide">{view}</div>
      {fx && <Burst kind={fx.kind} onDone={() => dispatch({ type: 'FX_CLEAR' })} />}
    </div>
  );
}

function Hud({ career }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const team = teamById(career.series, career.teamId);
  return (
    <div className="sticky top-0 z-40 bg-[#0a0d14]/85 backdrop-blur border-b border-white/5 px-4 py-2.5 flex items-center gap-3">
      <Crest series={career.series} teamId={career.teamId} size={32} />
      <div className="min-w-0 flex-1">
        <div className="font-bold text-sm truncate">{career.name}</div>
        <div className="text-[10px] text-white/40">{career.age} anni · {team?.short} · {career.series}</div>
      </div>
      <button onClick={() => setProfileOpen(true)} className="tap anim-pop" title="Profilo pilota">
        <Chip tone="amber">SKL {career.skill} ▾</Chip>
      </button>
      <Chip tone="emerald">{career.money.toFixed(1)}M€</Chip>
      {profileOpen && <ProfilePanel career={career} onClose={() => setProfileOpen(false)} />}
    </div>
  );
}

function gameRouter(state, dispatch) {
  const { screen, career, season, offers, dev } = state;
  switch (screen) {
    case 'create':
      return <Create onStart={(payload) => dispatch({ type: 'START_NEW', payload })} />;
    case 'createOffers':
      return (
        <Offers
          career={career}
          offers={offers}
          title="I primi sedili della tua carriera"
          onChoose={(offer) => dispatch({ type: 'ACCEPT_OFFER', offer })}
        />
      );
    case 'seasonSim':
      return <SeasonSim career={career} onDone={() => dispatch({ type: 'SEASON_SIM' })} />;
    case 'seasonResult':
      return <SeasonResult career={career} season={season} onContinue={() => dispatch({ type: 'SEASON_RESULT_DONE' })} />;
    case 'seasonEnd':
      return <SeasonEnd career={career} season={season} dev={dev} onDone={(programId) => dispatch({ type: 'OFFSEASON_DONE', programId })} />;
    case 'promotion':
      return (
        <PromotionScreen series={state.lastPromotion} onDone={() => dispatch({ type: 'PROMOTION_DONE' })} />
      );
    case 'transfer':
      return (
        <Offers
          career={career}
          offers={offers}
          title={`Mercato ${career.series}`}
          allowRetire
          onChoose={(offer) => dispatch({ type: 'TRANSFER_DONE', offer })}
        />
      );
    case 'seasonPreview':
      return (
        <PreviewScreen career={career} onDone={() => dispatch({ type: 'SEASON_PREVIEW_DONE' })} />
      );
    case 'career':
      return <Career career={career} summary={state.summary || careerSummary(career)} onRestart={() => dispatch({ type: 'GO_HOME' })} />;
    default:
      return (
        <Home
          hasExisting={Boolean(state.saved?.career)}
          onContinue={() => dispatch({ type: 'LOAD_SAVE', raw: JSON.parse(localStorage.getItem(GAME.SAVE_KEY)) })}
          onNew={() => dispatch({ type: 'NEW_GAME' })}
        />
      );
  }
}

// schermata promozione (F3 -> F2 -> F1)
function PromotionScreen({ series, onDone }) {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-5 gap-5 max-w-md mx-auto text-center">
      <div className="anim-pop text-7xl">🚀</div>
      <h1 className="text-3xl font-black">PROMOZIONE IN {series}!</h1>
      <p className="text-white/60 text-sm">
        {series === 'F1'
          ? 'Il sogno si avvera: un team ti ha scelto per il grid più veloce del mondo. 🏎️'
          : 'I risultati parlano: un gradino più su verso la Formula 1.'}
      </p>
      <button onClick={onDone} className="rounded-2xl bg-amber-400 text-black px-8 py-3 font-black tap">
        Al mercato →
      </button>
    </div>
  );
}

function PreviewScreen({ career, onDone }) {
  const team = teamById(career.series, career.teamId);
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-5 gap-5 max-w-md mx-auto text-center">
      <Crest series={career.series} teamId={career.teamId} size={64} />
      <h1 className="text-2xl font-black">Nuova stagione in {team.name}</h1>
      <p className="text-white/50 text-sm">{career.age} anni · {career.series} · Skill {career.skill}</p>
      <button onClick={onDone} className="rounded-2xl bg-amber-400 text-black px-8 py-3 font-black tap">
        Gareggia 🏁
      </button>
    </div>
  );
}
