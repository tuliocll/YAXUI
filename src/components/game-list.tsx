import { Disc3, FolderSearch } from "lucide-react"
import { Button } from "./ui/button"
import { GameRow, ROW_GRID } from "./game-row"
import type { Game } from "../lib/types"
import { cn } from "../lib/utils"
import { useT } from "../i18n"

interface GameListProps {
  games: Game[]
  onBrowse: () => void
  onRemove: (id: string) => void
  onToggle: (id: string) => void
  onSetCustomDestination: (id: string, dest: string) => void
}

export function GameList({
  games,
  onBrowse,
  onRemove,
  onToggle,
  onSetCustomDestination,
}: GameListProps) {
  const t = useT()
  if (games.length === 0) {
    return (
      <div className="flex flex-1 p-5">
        <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed text-center">
          <Disc3 className="size-10 text-primary" aria-hidden="true" />
          <div>
            <p className="text-base font-medium">{t("empty.title")}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("empty.hint")}
            </p>
          </div>
          <Button onClick={onBrowse}>
            <FolderSearch aria-hidden="true" />
            {t("empty.browse")}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        aria-hidden="true"
        className={cn(
          ROW_GRID,
          "border-b bg-muted/40 py-2 text-xs font-medium text-muted-foreground",
        )}
      >
        <span />
        <span>{t("list.game")}</span>
        <span className="text-right">{t("list.size")}</span>
        <span>{t("list.status")}</span>
        <span />
      </div>
      <ul className="flex-1 divide-y overflow-y-auto overscroll-contain" aria-label={t("list.label")}>
        {games.map((game) => (
          <GameRow
            key={game.id}
            game={game}
            onRemove={onRemove}
            onToggle={onToggle}
            onSetCustomDestination={onSetCustomDestination}
          />
        ))}
      </ul>
    </div>
  )
}
