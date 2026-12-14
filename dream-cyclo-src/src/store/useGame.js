import { useEffect, useReducer } from 'react';
import {
  createCareer, buildRivals, simStage, finishRace, applyOffseason,
  checkAutoRetirement, careerSummary,
} from '../engine/simulationEngine.js';
import { GAME } from '../data/events.js';

const SAVE_KEY = GAME.SAVE_KEY;
const SAVE_VERSION = GAME.SAVE_VERSION;

export const initialState = {
  screen: 'home',
  saved: null,
  career: null,
  raceId: null,
  raceState: null,
  stageResult: null,
  season: null,
  dev: null,
  autoRetire: false,
  summary: null,
  fx: null,
};

function hydrate(raw) {
  if (!raw || raw.v !== SAVE_VERSION) return null;
  return { ...initialState, ...raw.state, fx: null };
}

function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY));
    return hydrate(raw);
  } catch {
    return null;
  }
}

function persist(state) {
  const { screen, career, raceId, raceState, stageResult, season, dev, autoRetire, summary } = state;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      v: SAVE_VERSION,
      state: { screen, career, raceId, raceState, stageResult, season, dev, autoRetire, summary },
    }));
  } catch {
    /* storage non disponibile */
  }
}

export function useGame() {
  const [state, dispatch] = useReducer(reducer, initialState, (init) => ({ ...init, saved: loadSave() }));
  useEffect(() => {
    if (state.career) persist(state);
  }, [state]);
  return [state, dispatch];
}

function reducer(state, action) {
  switch (action.type) {
    case 'FX_CLEAR':
      return { ...state, fx: null };
    case 'NEW_GAME':
      return { ...initialState, saved: state.saved, screen: 'create' };
    case 'GO_HOME':
      return { ...state, screen: 'home' };
    case 'LOAD_SAVE': {
      const restored = hydrate(action.raw) || state.saved;
      return restored ? { ...restored, saved: state.saved } : state;
    }
    case 'START_NEW': {
      const { name, specialty, teamId } = action.payload;
      const career = createCareer({ name, specialty, teamId });
      return { ...state, career, screen: 'raceIntro' };
    }
    case 'RACE_CHOSEN': {
      const raceState = {
        raceId: action.raceId,
        stageIdx: 0,
        rivals: buildRivals(state.career, action.raceId),
        myRider: { name: state.career.name, teamId: state.career.teamId, isPlayer: true, gcTime: 0, points: 0, kom: 0 },
        gcTable: [],
        myPoints: 0,
        myKom: 0,
        stageWins: 0,
        daysInLeader: 0,
        leader: null,
        leaderIsPlayer: false,
        fatigue: 0,
        rivalFatigue: {},
      };
      return { ...state, raceId: action.raceId, raceState, screen: 'stage' };
    }
    case 'STAGE_RIDDEN': {
      const raceState = { ...state.raceState };
      // simStage muta i rivali dentro raceState.rivals; ricopia i campi aggiornati
      const result = simStage(state.career, raceState, action.tactic);
      if (result.stageWin) raceState.stageWins += 1;
      if (result.leaderIsPlayer) raceState.daysInLeader += 1;
      const fx = result.stageWin ? { kind: 'stagewin', key: Date.now() } : (result.leaderIsPlayer ? { kind: 'jersey', key: Date.now() } : null);
      return { ...state, raceState, stageResult: { ...result, stageNumber: raceState.stageIdx }, fx, screen: 'stageResult' };
    }
    case 'STAGE_DONE': {
      if (state.stageResult.finished) {
        const career = { ...state.career };
        const season = finishRace(career, state.raceState);
        return { ...state, career, season, screen: 'finalResult', fx: season.gcPos === 1 ? { kind: 'title', key: Date.now() } : null };
      }
      return { ...state, screen: 'stage' };
    }
    case 'FINAL_DONE': {
      const autoRetire = checkAutoRetirement(state.career);
      return { ...state, screen: 'seasonEnd', autoRetire };
    }
    case 'OFFSEASON_DONE': {
      const career = { ...state.career };
      const dev = applyOffseason(career, action.programId);
      if (state.autoRetire) {
        const summary = careerSummary(career);
        career.retired = true;
        return { ...state, career, dev, summary, screen: 'career' };
      }
      return { ...state, career, dev, screen: 'raceIntro' };
    }
    case 'RETIRE': {
      const career = { ...state.career };
      const summary = careerSummary(career);
      career.retired = true;
      return { ...state, career, summary, screen: 'career' };
    }
    default:
      return state;
  }
}
