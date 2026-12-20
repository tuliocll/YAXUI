import { Play, Square, Trash2, FolderOpen, ExternalLink, CheckCheck, X } from "lucide-react"
import { Button } from "./ui/button"
import { formatSize } from "../lib/utils"
import { useT } from "../i18n"

interface ConversionControlsProps {
  destination: string
  onDestinationChange: (val: string) => void
  isConverting: boolean
  isStopping: boolean
  totalGames: number
  totalSize: number
  completedCount: number
  pendingCount: number
  convertingCount: number
  onStart: () => void
  onStop: () => void
  onClearCompleted: () => void
  onClearAll: () => void
}

export function ConversionControls({
  destination,
  onDestinationChange,
  isConverting,
  isStopping,
  totalGames,
  totalSize,
  completedCount,
  pendingCount,
  convertingCount,
  onStart,
  onStop,
  onClearCompleted,
  onClearAll,
}: ConversionControlsProps) {
  const t = useT()
  const pickDestination = async () => {
    const folder = await tiny.dialog.pickFolder()
    if (folder) onDestinationChange(folder)
  }

  const summary = isStopping
    ? t("footer.stopping")
    : isConverting
      ? t("footer.converting", { converting: convertingCount, pending: pendingCount, done: completedCount })
      : t("footer.summary", { count: totalGames, size: formatSize(totalSize), done: completedCount })

  return (
    <footer className="border-t bg-card">
      <div className="flex items-center gap-3 border-b px-5 py-3">
        <span className="shrink-0 text-sm font-medium">{t("footer.destination")}</span>
        <Button
          variant="outline"
          onClick={pickDestination}
          disabled={isConverting}
          className="min-w-0 flex-1 justify-start font-normal"
        >
          <FolderOpen className="text-primary" aria-hidden="true" />
          {destination ? (
            <span className="truncate font-mono text-xs" title={destination}>
              {destination}
            </span>
          ) : (
            <span className="truncate text-muted-foreground">{t("footer.sameFolder")}</span>
          )}
        </Button>
        {destination && (
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => tiny.app.shell.open(destination)}
              aria-label={t("footer.openDestination")}
              title={t("footer.openDestination")}
            >
              <ExternalLink aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDestinationChange("")}
              disabled={isConverting}
              aria-label={t("footer.resetDestination")}
              title={t("footer.resetDestination")}
            >
              <X aria-hidden="true" />
            </Button>
          </>
        )}
      </div>

      <div className="flex items-center gap-2 px-5 py-3">
        {totalGames > 0 && !isConverting && (
          <Button variant="ghost" size="sm" onClick={onClearAll}>
            <Trash2 aria-hidden="true" />
            {t("footer.clearAll")}
          </Button>
        )}
        {completedCount > 0 && !isConverting && (
          <Button variant="ghost" size="sm" onClick={onClearCompleted}>
            <CheckCheck aria-hidden="true" />
            {t("footer.clearDone")}
          </Button>
        )}

        <p className="ml-auto text-sm text-muted-foreground tabular-nums" aria-live="polite">
          {totalGames > 0 && summary}
        </p>

        {isConverting ? (
          <Button variant="destructive" onClick={onStop} disabled={isStopping}>
            <Square aria-hidden="true" />
            {t("footer.stop")}
          </Button>
        ) : (
          <Button onClick={onStart} disabled={pendingCount === 0}>
            <Play aria-hidden="true" />
            {pendingCount > 0 ? t("footer.convertCount", { count: pendingCount }) : t("footer.convert")}
          </Button>
        )}
      </div>
    </footer>
  )
}
