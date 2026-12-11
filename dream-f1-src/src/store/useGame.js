import { useEffect, useReducer } from 'react';
import {
  createCareer, seatOffers, acceptOffer, simSeason, applyOffseason,
  promotionEligible, demotion, checkAutoRetirement, commitSeason, commitTrophies,
  careerSummary,
} from '../engine/simulationEngine.js';
import { GAME } from '../data/events.js';
import { SERIES_ORDER } from '../data/teams.js';

const SAVE_KEY = GAME.SAVE_KEY;
const SAVE_VERSION = GAME.SAVE_VERSION;

export const initialState = {
  screen: 'home',
  saved: null,
  career: null,
  offers: null,
  season: null,
  dev: null,
  lastPromotion: null,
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
  const { screen, career, offers, season, dev, lastPromotion, autoRetire, summary } = state;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      v: SAVE_VERSION,
      state: { screen, career, offers, season, dev, lastPromotion, autoRetire, summary },
    }));
  } catch {
    /* storage non disponibile: il gioco continua in memoria */
  }
}

export function useGame() {
  const [state, dispatch] = useReducer(reducer, initialState, (init) => ({ ...init, saved: loadSave() }));

  useEffect(() => {
    if (state.career) persist(state);
  }, [state]);

  return [state, dispatch];
}

function bigFx(season) {
  if (season?.title) return 'title';
  if (season?.wins >= 3) return 'win';
  if (season?.podiums >= 5) return 'podium';
  return null;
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
      const { name, talent, budget } = action.payload;
      let career = createCareer({ name: name || 'Pilota', talent, budget });
      const offers = seatOffers(career);
      return { ...state, career, offers, screen: 'createOffers' };
    }

    case 'ACCEPT_OFFER': {
      const career = { ...state.career };
      acceptOffer(career, action.offer);
      return { ...state, career, offers: null, screen: 'seasonSim', fx: { kind: 'sign', key: Date.now() } };
    }

    case 'SEASON_SIM': {
      const career = { ...state.career };
      const { season } = simSeason(career);
      commitSeason(career, season);
      commitTrophies(career, season);
      return { ...state, career, season, screen: 'seasonResult', fx: bigFx(season) ? { kind: bigFx(season), key: Date.now() } : null };
    }

    case 'SEASON_RESULT_DONE':
      return { ...state, screen: 'seasonEnd' };

    case 'OFFSEASON_DONE': {
      const career = { ...state.career };
      const dev = applyOffseason(career, action.programId);
      const promo = promotionEligible(career);
      const autoRetire = checkAutoRetirement(career);
      let screen = 'transfer';
      let lastPromotion = null;
      if (promo) {
        const idx = SERIES_ORDER.indexOf(career.series);
        career.series = SERIES_ORDER[idx + 1];
        career.teamId = null;
        lastPromotion = career.series;
        screen = 'promotion';
      } else if (autoRetire) {
        screen = 'career';
      }
      return { ...state, career, dev, lastPromotion, autoRetire, screen, offers: screen === 'transfer' ? seatOffers(career) : null };
    }

    case 'PROMOTION_DONE':
      return { ...state, screen: 'transfer', offers: seatOffers(state.career) };

    case 'TRANSFER_DONE': {
      const career = { ...state.career };
      acceptOffer(career, action.offer);
      const retired = action.offer.retire;
      if (retired) {
        const summary = careerSummary(career);
        career.retired = true;
        return { ...state, career, summary, offers: null, screen: 'career', fx: null };
      }
      return { ...state, career, offers: null, screen: 'seasonPreview' };
    }

    case 'SEASON_PREVIEW_DONE':
      return { ...state, screen: 'seasonSim' };

    default:
      return state;
  }
}
