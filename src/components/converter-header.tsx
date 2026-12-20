import { Plus } from "lucide-react"
import { version } from "../../tinyjs.json"
import icon from "../../icon.png"
import { Button } from "./ui/button"
import { useT } from "../i18n"
import { SettingsModal, type ConversionSettings } from "./settings-modal"

interface ConverterHeaderProps {
  settings: ConversionSettings
  onSettingsChange: (settings: ConversionSettings) => void
  onBrowse: () => void
  isConverting: boolean
  hasGames: boolean
}

export function ConverterHeader({
  settings,
  onSettingsChange,
  onBrowse,
  isConverting,
  hasGames,
}: ConverterHeaderProps) {
  const t = useT()
  return (
    <header className="flex items-center gap-3 border-b bg-card px-5 py-3">
      <img src={icon} alt="" width={32} height={32} className="size-8" />
      <h1 className="flex items-baseline gap-2 text-base font-semibold tracking-tight" translate="no">
        YAXUI
        <span className="font-mono text-xs font-normal text-muted-foreground">v{version}</span>
      </h1>
      <div className="ml-auto flex items-center gap-1">
        {hasGames && (
          <Button variant="outline" size="sm" onClick={onBrowse}>
            <Plus aria-hidden="true" />
            {t("header.addIsos")}
          </Button>
        )}
        <SettingsModal
          settings={settings}
          onSettingsChange={onSettingsChange}
          disabled={isConverting}
        />
      </div>
    </header>
  )
}
