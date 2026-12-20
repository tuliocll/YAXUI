import { useState } from "react"
import { Monitor, Moon, Settings2, Sun } from "lucide-react"
import { Button } from "./ui/button"
import { Switch } from "./ui/switch"
import { Label } from "./ui/label"
import { Slider } from "./ui/slider"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip"
import { cn } from "../lib/utils"
import { LANGUAGES, useT, type Lang } from "../i18n"
import { getPrefs, savePrefs, type Prefs, type Theme } from "../lib/prefs"

export interface ConversionSettings {
  parallelEnabled: boolean
  parallelCount: number
}

interface SettingsModalProps {
  settings: ConversionSettings
  onSettingsChange: (settings: ConversionSettings) => void
  disabled?: boolean
}

const REPO_URL = "https://github.com/tuliocll/YAXUI"
// GitHub's own mark (Primer octicon "mark-github"); lucide no longer ships brand icons.
const GITHUB_MARK =
  "M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"

const THEMES = [
  { value: "system", icon: Monitor },
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
] as const

export function SettingsModal({ settings, onSettingsChange, disabled }: SettingsModalProps) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<ConversionSettings>(settings)
  const [prefs, setPrefs] = useState<Prefs>(getPrefs)

  const handleOpen = () => {
    setDraft({ ...settings })
    setPrefs(getPrefs())
    setOpen(true)
  }

  const handleSave = () => {
    onSettingsChange(draft)
    savePrefs(prefs)
    setOpen(false)
  }

  return (
    <>
      <TooltipProvider delayDuration={300}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleOpen}
              disabled={disabled}
              className="text-muted-foreground"
              aria-label={t("settings.open")}
            >
              <Settings2 aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">{t("settings.open")}</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("settings.title")}</DialogTitle>
            <DialogDescription>{t("settings.description")}</DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-2">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label htmlFor="parallel-toggle">{t("settings.parallel")}</Label>
                <p className="text-sm text-muted-foreground">{t("settings.parallelHint")}</p>
              </div>
              <Switch
                id="parallel-toggle"
                checked={draft.parallelEnabled}
                onCheckedChange={(checked) =>
                  setDraft((prev) => ({ ...prev, parallelEnabled: checked }))
                }
              />
            </div>

            <div className={cn("space-y-3", !draft.parallelEnabled && "opacity-50")}>
              <div className="flex items-center justify-between">
                <Label id="concurrency-label">{t("settings.concurrency")}</Label>
                <span className="font-mono text-sm font-semibold tabular-nums text-primary">
                  {draft.parallelCount}
                </span>
              </div>
              <Slider
                min={2}
                max={8}
                step={1}
                value={[draft.parallelCount]}
                onValueChange={([val]) => setDraft((prev) => ({ ...prev, parallelCount: val }))}
                disabled={!draft.parallelEnabled}
                aria-labelledby="concurrency-label"
              />
              <p className="text-sm text-muted-foreground">{t("settings.concurrencyHint")}</p>
            </div>

            <div className="space-y-2 border-t pt-6">
              <Label id="theme-label">{t("settings.theme")}</Label>
              <div
                role="radiogroup"
                aria-labelledby="theme-label"
                className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1"
              >
                {THEMES.map(({ value, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={prefs.theme === value}
                    onClick={() => setPrefs((p) => ({ ...p, theme: value as Theme }))}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-md py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                      prefs.theme === value && "bg-card text-foreground shadow-sm",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {t(`settings.theme.${value}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="language">{t("settings.language")}</Label>
              <select
                id="language"
                value={prefs.lang}
                onChange={(e) => setPrefs((p) => ({ ...p, lang: e.target.value as Lang }))}
                className="h-9 rounded-md border bg-card px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                {Object.entries(LANGUAGES).map(([code, { label }]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-4 border-t pt-6">
              <p className="text-sm text-muted-foreground">{t("settings.openSource")}</p>
              <Button variant="outline" size="sm" asChild>
                <a
                  href={REPO_URL}
                  // The webview would navigate itself; open the browser instead.
                  onClick={(e) => {
                    e.preventDefault()
                    tiny.app.shell.open(REPO_URL)
                  }}
                >
                  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d={GITHUB_MARK} />
                  </svg>
                  GitHub
                </a>
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t("settings.cancel")}
            </Button>
            <Button onClick={handleSave}>{t("settings.save")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
