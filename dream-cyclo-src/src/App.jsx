import { useState } from 'react';
import { useGame } from './store/useGame.js';
import Burst from './components/Burst.jsx';
import ProfilePanel from './components/ProfilePanel.jsx';
import { Crest, Chip } from './components/ui.jsx';
import { SPECIALTIES, teamById } from './data/races.js';
import { careerSummary } from './engine/simulationEngine.js';
import { GAME } from './data/events.js';
import Home from './screens/Home.jsx';
import Create from './screens/Create.jsx';
import RaceIntro from './screens/RaceIntro.jsx';
import Stage from './screens/Stage.jsx';
import StageResult from './screens/StageResult.jsx';
import FinalResult from './screens/FinalResult.jsx';
import SeasonEnd from './screens/SeasonEnd.jsx';
import Career from './screens/Career.jsx';

export default function App() {
  const [state, dispatch] = useGame();
  const { screen, career, fx } = state;

  const view = gameRouter(state, dispatch);
  const isGameScreen = !['home', 'create', 'career'].includes(screen);

  return (
    <div className="min-h-dvh bg-[#0a0d14] bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.08),transparent_55%)]">
      {isGameScreen && career && <Hud career={career} raceId={state.raceId} />}
      <div key={screen} className="anim-slide">{view}</div>
      {fx && <Burst kind={fx.kind} onDone={() => dispatch({ type: 'FX_CLEAR' })} />}
    </div>
  );
}

function Hud({ career, raceId }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const team = teamById(career.teamId);
  const spec = SPECIALTIES.find((s) => s.id === career.specialty);
  const leading = raceId && stateLeading(career, raceId);

  return (
    <div className="sticky top-0 z-40 bg-[#0a0d14]/85 backdrop-blur border-b border-white/5 px-4 py-2.5 flex items-center gap-3">
      <Crest teamId={career.teamId} size={32} />
      <div className="min-w-0 flex-1">
        <div className="font-bold text-sm truncate">{career.name}</div>
        <div className="text-[10px] text-white/40">{career.age} anni · {spec?.label} · {team?.short}</div>
      </div>
      {leading && <Chip tone="amber">🎽 in maglia</Chip>}
      <button onClick={() => setProfileOpen(true)} className="tap anim-pop" title="Profilo ciclista">
        <Chip tone="emerald">Profilo ▾</Chip>
      </button>
      {profileOpen && <ProfilePanel career={career} onClose={() => setProfileOpen(false)} />}
    </div>
  );
}

function stateLeading(career, raceId) {
  // indicatore veloce: vittorie di tappa o giorni in maglia nella stagione corrente
  const seasons = career.seasons;
  const last = seasons[seasons.length - 1];
  return Boolean(last && (last.daysInYellow > 0 || last.stageWins > 0));
}

function gameRouter(state, dispatch) {
  const { screen, career, raceId, raceState, stageResult, season, dev, summary } = state;
  switch (screen) {
    case 'create':
      return <Create onStart={(payload) => dispatch({ type: 'START_NEW', payload })} />;
    case 'raceIntro':
      return (
        <RaceIntro
          career={career}
          onChoose={(id) => dispatch({ type: 'RACE_CHOSEN', raceId: id })}
          onRetire={() => dispatch({ type: 'RETIRE' })}
        />
      );
    case 'stage':
      return (
        <Stage
          career={career}
          raceId={raceId}
          raceState={raceState}
          onRide={(tactic) => dispatch({ type: 'STAGE_RIDDEN', tactic })}
        />
      );
    case 'stageResult':
      return (
        <StageResult
          career={career}
          raceId={raceId}
          result={stageResult}
          raceState={raceState}
          onContinue={() => dispatch({ type: 'STAGE_DONE' })}
        />
      );
    case 'finalResult':
      return (
        <FinalResult
          career={career}
          raceId={raceId}
          season={season}
          onContinue={() => dispatch({ type: 'FINAL_DONE' })}
        />
      );
    case 'seasonEnd':
      return (
        <SeasonEnd
          career={career}
          season={season}
          dev={dev}
          autoRetire={state.autoRetire}
          onDone={(programId) => dispatch({ type: 'OFFSEASON_DONE', programId })}
          onRetire={() => dispatch({ type: 'RETIRE' })}
        />
      );
    case 'career':
      return (
        <Career
          career={career}
          summary={summary || careerSummary(career)}
          onRestart={() => dispatch({ type: 'GO_HOME' })}
        />
      );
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
