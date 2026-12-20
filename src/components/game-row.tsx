import { useState } from "react"
import {
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader2,
  MoreHorizontal,
  FolderOpen,
  FolderX,
  Copy,
  Check,
} from "lucide-react"
import { Button } from "./ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog"
import type { Game } from "../lib/types"
import { cn, formatSize } from "../lib/utils"
import { useT, type Key } from "../i18n"

// Shared by the list header and every row so the columns line up.
export const ROW_GRID =
  "grid grid-cols-[1rem_minmax(0,1fr)_4.5rem_7.5rem_2.25rem] items-center gap-4 px-5"

interface GameRowProps {
  game: Game
  onRemove: (id: string) => void
  onToggle: (id: string) => void
  onSetCustomDestination: (id: string, dest: string) => void
}

const statusConfig: Record<Game["status"], { label: Key; icon: typeof Clock; className: string }> = {
  queued: { label: "status.queued", icon: Clock, className: "text-muted-foreground" },
  converting: { label: "status.converting", icon: Loader2, className: "text-foreground" },
  completed: { label: "status.completed", icon: CheckCircle2, className: "text-success" },
  error: { label: "status.error", icon: AlertCircle, className: "text-destructive" },
}

// The one-line error under the game; a click opens the whole message to read or copy.
function ErrorDetail({ name, message }: { name: string; message: string }) {
  const t = useT()
  const [copied, setCopied] = useState(false)
  const copy = () =>
    tiny.clipboard.write({ text: message }).then(() => setCopied(true), () => {})

  return (
    <Dialog onOpenChange={() => setCopied(false)}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="mt-0.5 block w-full truncate rounded-sm text-left text-xs text-destructive underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          title={t("row.errorShow")}
        >
          {message}
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("row.errorTitle", { name })}</DialogTitle>
          <DialogDescription className="sr-only">{t("row.errorShow")}</DialogDescription>
        </DialogHeader>
        <pre className="max-h-64 overflow-auto rounded-md bg-muted p-3 font-mono text-xs whitespace-pre-wrap wrap-anywhere select-text">
          {message}
        </pre>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">{t("row.close")}</Button>
          </DialogClose>
          <Button onClick={copy}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied ? t("row.copied") : t("row.copy")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function GameRow({ game, onRemove, onToggle, onSetCustomDestination }: GameRowProps) {
  const t = useT()
  const config = statusConfig[game.status]
  const StatusIcon = config.icon
  const locked = game.status === "converting" || game.status === "completed"

  const pickDestination = async () => {
    const folder = await tiny.dialog.pickFolder()
    if (folder) onSetCustomDestination(game.id, folder)
  }

  return (
    <li
      className={cn(
        ROW_GRID,
        "py-3 transition-colors hover:bg-muted/40",
        !game.enabled && !locked && "opacity-55",
      )}
    >
      <input
        type="checkbox"
        checked={game.enabled}
        onChange={() => onToggle(game.id)}
        disabled={locked}
        aria-label={t("row.convert", { name: game.name })}
        className="size-4 accent-primary"
      />

      <div className="min-w-0">
        <p className="truncate text-sm font-medium" title={game.name}>
          {game.name}
        </p>
        <p className="truncate font-mono text-xs text-muted-foreground select-text" title={game.filePath}>
          {game.filePath}
        </p>
        {game.customDestination && (
          <p
            className="flex min-w-0 items-center gap-1 font-mono text-xs text-primary select-text"
            title={t("row.extractsTo", { path: game.customDestination })}
          >
            <FolderOpen className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{game.customDestination}</span>
          </p>
        )}
        {game.status === "converting" && (
          <>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <div className="bar-indeterminate h-full w-2/5 rounded-full bg-primary" />
            </div>
            <p className="mt-1 truncate font-mono text-xs text-muted-foreground" title={game.detail}>
              {game.detail || t("row.starting")}
            </p>
          </>
        )}
        {game.status === "error" && game.detail && <ErrorDetail name={game.name} message={game.detail} />}
      </div>

      <span className="text-right font-mono text-xs tabular-nums text-muted-foreground">
        {formatSize(game.size)}
      </span>

      <span className={cn("flex items-center gap-1.5 text-xs font-medium", config.className)}>
        <StatusIcon
          className={cn("size-3.5 shrink-0", game.status === "converting" && "motion-safe:animate-spin")}
          aria-hidden="true"
        />
        {t(config.label)}
      </span>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="text-muted-foreground" aria-label={t("row.options", { name: game.name })}>
            <MoreHorizontal aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onSelect={pickDestination} disabled={locked}>
            <FolderOpen aria-hidden="true" />
            {t("row.chooseDestination")}
          </DropdownMenuItem>
          {game.customDestination && (
            <DropdownMenuItem onSelect={() => onSetCustomDestination(game.id, "")} disabled={locked}>
              <FolderX aria-hidden="true" />
              {t("row.useDefaultDestination")}
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => onRemove(game.id)}
            disabled={game.status === "converting"}
            variant="destructive"
          >
            <Trash2 aria-hidden="true" />
            {t("row.remove")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  )
}
