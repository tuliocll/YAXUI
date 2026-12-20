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
