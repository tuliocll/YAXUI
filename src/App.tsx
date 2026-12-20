import { ConversionControls } from './components/conversion-controls';
import { ConverterHeader } from './components/converter-header';
import { GameList } from './components/game-list';
import { useGameQueue } from './hooks/use-game-queue';

export default function App() {
  const q = useGameQueue();

  return (
    <main className="flex h-screen flex-col overflow-hidden bg-background">
      <ConverterHeader
        settings={q.settings}
        onSettingsChange={q.setSettings}
        onBrowse={q.browseGames}
        isConverting={q.isConverting}
        hasGames={q.games.length > 0}
      />
      <GameList
        games={q.games}
        onBrowse={q.browseGames}
        onRemove={q.removeGame}
        onToggle={q.toggleGame}
        onSetCustomDestination={q.setCustomDestination}
      />
      <ConversionControls
        destination={q.destination}
        onDestinationChange={q.setDestination}
        isConverting={q.isConverting}
        isStopping={q.isStopping}
        totalGames={q.games.length}
        totalSize={q.totalSize}
        completedCount={q.completedCount}
        pendingCount={q.pendingCount}
        convertingCount={q.convertingCount}
        onStart={q.startConversion}
        onStop={q.stopConversion}
        onClearCompleted={q.clearCompleted}
        onClearAll={q.clearAll}
      />
    </main>
  );
}
