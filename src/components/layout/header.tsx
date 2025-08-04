
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { AuthButtons } from './auth-buttons';
import { LanguageSwitcher } from './language-switcher';
import type { Locale } from '@/i18n.config';
import { Button } from '@/components/ui/button';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from '@/components/ui/sheet';
import { Menu } from 'lucide-react';

interface HeaderData {
  siteName: string;
  logoUrl?: string;
  navLinks: Array<{
    title: string;
    href: string;
  }>;
}

const getInitials = (siteName: string): string => {
  if (!siteName) return '';
  return siteName
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

export function Header({ lang, dictionary, headerData }: { lang: Locale, dictionary: any, headerData?: HeaderData }) {
  if (!dictionary || !headerData) return null;
  const siteInitials = getInitials(headerData?.siteName);
  const firstInitial = siteInitials.length > 0 ? siteInitials[0] : '';
  const secondInitial = siteInitials.length > 1 ? siteInitials.substring(1) : '';

  return (
    <header className="relative bg-gradient-to-r from-background via-background/95 to-background/90 backdrop-blur-md border-b border-border/50 shadow-lg shadow-black/5 sticky top-0 z-50">
      {/* Subtle gradient overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
      
      {/* Main header content */}
      <div className="relative py-4 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto flex items-center justify-between">
          {/* Logo and Navigation */}
          <div className="flex items-center gap-6">
            <Link href={`/${lang}`} className="flex items-center gap-2 group">
              {headerData.logoUrl ? (
                <div className="relative overflow-hidden rounded-lg shadow-md group-hover:shadow-lg transition-all duration-300">
                  <Image 
                    src={headerData.logoUrl} 
                    alt={headerData.siteName || 'Site Logo'} 
                    width={40} 
                    height={40} 
                    className="h-10 w-auto object-cover group-hover:scale-105 transition-transform duration-300" 
                  />
                </div>
              ) : (
                <div className="relative">
                  <div className="bg-gradient-to-br from-primary to-primary/80 rounded-lg p-2 shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105">
                    <h1 className="text-2xl font-bold tracking-tighter text-primary-foreground">
                      <span className="text-white text-3xl">{firstInitial}</span>
                      <span className="text-white/90">{secondInitial}</span>
                    </h1>
                  </div>
                  {/* Subtle glow effect */}
                  <div className="absolute inset-0 bg-primary/20 rounded-lg blur-xl -z-10 group-hover:bg-primary/30 transition-colors duration-300" />
                </div>
              )}
            </Link>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              {headerData.navLinks.map(link => (
                <Link 
                  key={link.href} 
                  href={`/${lang}${link.href}`} 
                  className="relative text-muted-foreground hover:text-foreground transition-colors duration-200 font-medium group"
                >
                  {link.title}
                  {/* Underline animation */}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
                </Link>
              ))}
            </nav>
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4">
            <AuthButtons lang={lang} dictionary={dictionary.auth} />
            <LanguageSwitcher currentLocale={lang} />
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="relative">
                  <Menu className="h-5 w-5" />
                  {/* Notification dot */}
                  <span className="absolute -top-1 -right-1 h-2 w-2 bg-primary rounded-full" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px] bg-background/95 backdrop-blur-md border-l border-border/50">
                <SheetHeader>
                  <SheetTitle className="text-left">Menu</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-4 mt-6">
                  {/* Mobile Navigation */}
                  <nav className="flex flex-col gap-2">
                    {headerData.navLinks.map(link => (
                      <Link 
                        key={link.href} 
                        href={`/${lang}${link.href}`} 
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors duration-200"
                      >
                        {link.title}
                      </Link>
                    ))}
                  </nav>
                  
                  <div className="border-t border-border/50 pt-4">
                    <AuthButtons lang={lang} dictionary={dictionary.auth} />
                  </div>
                  
                  <div className="border-t border-border/50 pt-4">
                    <LanguageSwitcher currentLocale={lang} />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
      
      {/* Subtle bottom shadow for depth */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border/50 to-transparent" />
    </header>
  );
}
