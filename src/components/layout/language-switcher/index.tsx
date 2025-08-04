
'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { i18n, type Locale } from '@/i18n.config'
import { Button } from "@/components/ui/button";
import { ChevronDown, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function LanguageSwitcher({ currentLocale }: { currentLocale: Locale }) {
  const pathName = usePathname()

  const redirectedPathName = (locale: Locale) => {
    if (!pathName) return '/'
    const segments = pathName.split('/')
    segments[1] = locale
    return segments.join('/')
  }

  const getLanguageDisplay = (locale: Locale) => {
    const langConfig = i18n.languages[locale as keyof typeof i18n.languages]
    return langConfig?.nativeName || langConfig?.name || locale
  }

  return (
    <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                <span>{getLanguageDisplay(currentLocale)}</span>
                <ChevronDown className="w-4 h-4" />
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
             {i18n.locales.map(locale => {
                if(locale === currentLocale) return null;
                const langConfig = i18n.languages[locale as keyof typeof i18n.languages]
                return (
                    <DropdownMenuItem asChild key={locale}>
                        <Link href={redirectedPathName(locale)} className="flex items-center gap-2">
                            <span>{getLanguageDisplay(locale)}</span>
                            {langConfig?.rtl && (
                                <span className="text-xs text-muted-foreground">RTL</span>
                            )}
                        </Link>
                    </DropdownMenuItem>
                )
             })}
        </DropdownMenuContent>
    </DropdownMenu>
  )
}
