'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  Home, 
  Ticket, 
  User, 
  Settings,
  Calendar,
  Heart
} from 'lucide-react';
import type { Locale } from '@/i18n.config';

interface MobileBottomNavProps {
  lang: Locale;
  dictionary: any;
}

export function MobileBottomNav({ lang, dictionary }: MobileBottomNavProps) {
  const pathname = usePathname();
  
  // Check if we're in the booking flow (exclude from bottom nav)
  const isInBookingFlow = pathname.includes('/book/') || 
                         pathname.includes('/checkout/') || 
                         pathname.includes('/booking/') ||
                         pathname.includes('/confirmation/');

  // Don't show on booking flow pages or admin pages
  if (isInBookingFlow || pathname.includes('/admin/')) {
    return null;
  }

  const navItems = [
    {
      href: `/${lang}`,
      icon: Home,
      label: dictionary.navigation?.home || 'Home',
      active: pathname === `/${lang}` || pathname === `/${lang}/`
    },
    {
      href: `/${lang}/bookings`,
      icon: Ticket,
      label: dictionary.navigation?.bookings || 'Bookings',
      active: pathname.includes('/bookings')
    },
    {
      href: `/${lang}/movies`,
      icon: Calendar,
      label: dictionary.navigation?.movies || 'Movies',
      active: pathname.includes('/movies')
    },
    {
      href: `/${lang}/profile`,
      icon: User,
      label: dictionary.navigation?.profile || 'Profile',
      active: pathname.includes('/profile')
    }
  ];

  return (
    <>
      {/* Bottom spacing for mobile nav */}
      <div className="h-20 md:hidden" />
      
      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
        {/* Background with enhanced blur effect */}
        <div className="absolute inset-0 bg-gradient-to-t from-background/98 via-background/95 to-background/90 backdrop-blur-xl border-t border-border/60 shadow-2xl shadow-black/10" />
        
        {/* Navigation Items */}
        <div className="relative flex items-center justify-around px-4 py-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center w-16 h-16 rounded-2xl transition-all duration-500 group relative overflow-hidden",
                item.active 
                  ? "text-primary-foreground" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {/* Active background with gradient */}
              {item.active && (
                <>
                  {/* Main active background */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-primary/80 rounded-2xl shadow-lg shadow-primary/30" />
                  
                  {/* Animated glow effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/40 via-primary/20 to-transparent rounded-2xl animate-pulse" />
                  
                  {/* Top highlight */}
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary-foreground/30 to-transparent" />
                </>
              )}
              
              {/* Icon container */}
              <div className={cn(
                "relative z-10 p-2.5 rounded-xl transition-all duration-500 flex items-center justify-center",
                item.active 
                  ? "text-primary-foreground scale-110" 
                  : "group-hover:bg-accent/50 group-hover:scale-105"
              )}>
                <item.icon className={cn(
                  "transition-all duration-500",
                  item.active ? "w-6 h-6" : "w-5 h-5"
                )} />
              </div>
              
              {/* Label with enhanced styling */}
              <span className={cn(
                "text-xs font-semibold mt-1 transition-all duration-500 relative z-10",
                item.active 
                  ? "text-primary-foreground opacity-100" 
                  : "text-muted-foreground group-hover:text-foreground group-hover:opacity-100 opacity-80"
              )}>
                {item.label}
              </span>
              
              {/* Active indicator dot */}
              {item.active && (
                <div className="absolute -bottom-1 w-1.5 h-1.5 bg-primary-foreground rounded-full animate-bounce" />
              )}
              
              {/* Hover effect for inactive items */}
              {!item.active && (
                <div className="absolute inset-0 bg-gradient-to-br from-accent/20 via-accent/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              )}
            </Link>
          ))}
        </div>
        
        {/* Enhanced top border with gradient */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border/80 to-transparent" />
        
        {/* Bottom safe area for devices with home indicator */}
        <div className="h-1 bg-gradient-to-t from-background/50 to-transparent" />
      </nav>
    </>
  );
} 