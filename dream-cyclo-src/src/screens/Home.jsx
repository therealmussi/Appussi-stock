import { Button, Chip } from '../components/ui.jsx';

export default function Home({ hasExisting, onContinue, onNew }) {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-5 py-8 gap-6 max-w-md mx-auto text-center">
      <div className="anim-pop text-7xl">🚴</div>
      <div>
        <h1 className="text-4xl font-black tracking-tight">Dream<span className="shimmer-text">Cyclo</span></h1>
        <p className="text-white/50 mt-2 text-sm">Tre settimane, ventuna tappe, maglie da conquistare.</p>
      </div>
      <div className="flex flex-wrap gap-2 justify-center">
        <Chip tone="amber">Tour de France</Chip>
        <Chip tone="rose">Giro d'Italia</Chip>
        <Chip tone="emerald">Vuelta a España</Chip>
      </div>
      <div className="flex flex-col gap-3 w-full mt-2">
        {hasExisting && <Button onClick={onContinue} tone="green">▶️ Continua carriera</Button>}
        <Button onClick={onNew}>{hasExisting ? 'Nuova carriera' : '🚴 Inizia la carriera'}</Button>
      </div>
      <p className="text-[11px] text-white/30 mt-4">Developed by Matteo Mussillon</p>
    </div>
  );
}
