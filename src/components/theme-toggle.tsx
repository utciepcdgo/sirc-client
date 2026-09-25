import { useEffect, useState } from 'react'
import { MonitorIcon, MoonIcon, SunIcon } from 'lucide-react'
import { useTheme } from 'next-themes'

import { Button } from '#/components/ui/button'

const themeOptions = [
  { value: 'system', label: 'Sistema', icon: MonitorIcon },
  { value: 'light', label: 'Claro', icon: SunIcon },
  { value: 'dark', label: 'Oscuro', icon: MoonIcon },
] as const

type ThemeValue = (typeof themeOptions)[number]['value']

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  const currentTheme =
    mounted && isThemeValue(theme) ? theme : themeOptions[0].value
  const currentIndex = themeOptions.findIndex(
    (option) => option.value === currentTheme,
  )
  const currentOption = themeOptions[currentIndex] ?? themeOptions[0]
  const nextOption =
    themeOptions[(currentIndex + 1) % themeOptions.length] ?? themeOptions[0]
  const Icon = currentOption.icon
  const accessibleLabel = `Tema: ${currentOption.label}. Cambiar a ${nextOption.label.toLowerCase()}`

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={accessibleLabel}
      title={accessibleLabel}
      onClick={() => setTheme(nextOption.value)}
    >
      <Icon aria-hidden="true" />
    </Button>
  )
}

function isThemeValue(value: string | undefined): value is ThemeValue {
  return themeOptions.some((option) => option.value === value)
}
