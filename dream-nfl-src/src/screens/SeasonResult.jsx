import { useState } from 'react';
import { Chip, Crest, SeedChip, StatBox, fmtYds, tdOf, snapsOf, gpOf } from '../components/ui.jsx';
import { teamById } from '../data/teams.js';
import { standingsAround } from '../engine/simulationEngine.js';

export default function SeasonResult({ career, season, onContinue }) {
  const isRookie = career.seasons.length === 0;
  const standings = standingsAround(season);

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-5 py-8 gap-5 max-w-md mx-auto">
      <div className="flex items-center gap-3 anim-pop">
        <Crest teamId={season.teamId} size={48} />
        <div>
          <div className="font-black text-lg">Season — age {career.age}</div>
          <SeedChip season={season} />
        </div>
      </div>

      <div className="card-glass rounded-3xl p-5 w-full anim-pop">
        <div className="text-center">
          <div className="text-5xl font-black tracking-tight">
            {season.wins}<span className="text-white/30 text-3xl">–</span>{season.losses}
          </div>
          <div className="text-[11px] uppercase tracking-wider text-white/40 mt-1">Record {isRookie ? 'rookie year' : ''}</div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/5">
          <div className="text-[11px] uppercase tracking-widest text-white/40">Standings — your position: {standings.playerPos}</div>
          <div className="mt-2 space-y-1">
            {standings.rows.map((r) => {
              const team = teamById(r.teamId);
              return (
                <div key={r.teamId} className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-xs ${r.isPlayer ? 'bg-amber-500/15 border border-amber-400/40 text-amber-300' : 'bg-white/5'}`}>
                  <span className="w-4 text-white/40 font-bold">{r.pos}</span>
                  <Crest teamId={r.teamId} size={18} />
                  <span className="truncate">{team?.city} {team?.name}{r.isPlayer ? ' — you' : ''}</span>
                  <span className="ml-auto font-bold">{r.wins}-{r.losses}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 mt-5">
          <StatBox label="YPG" value={fmtYds(season.ppg)} tone="text-amber-300" />
          <StatBox label="TD" value={tdOf(season.rpg)} />
          <StatBox label="SNAPS" value={snapsOf(season.minutes)} tone="text-white/70" />
          <StatBox label="GP" value={gpOf(season.minutes)} />
        </div>

        {season.events?.length > 0 && (
          <div className="mt-5 pt-4 border-t border-white/5 space-y-2">
            <div className="text-[11px] uppercase tracking-widest text-white/40">Season storyline</div>
            {season.events.map((ev) => (
              <div key={ev.id} className="anim-pop">
                <Chip tone={ev.tone}>{ev.icon} {ev.label}{ev.ppg !== 0 ? ` (${ev.ppg > 0 ? '+' : ''}${Math.round(ev.ppg * 250)} yds/g)` : ''}</Chip>
                <p className="text-xs text-white/50 mt-1 italic">{ev.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={onContinue}
        className="w-full max-w-md rounded-2xl py-4 font-black uppercase tracking-wider text-black bg-gradient-to-r from-fuchsia-500 to-fuchsia-400 tap"
      >
        🏆 Awards &amp; Playoffs
      </button>
    </div>
  );
}
