
'use client';

import {
  Bell,
  Home,
  LineChart,
  Package,
  Package2,
  Search,
  ShoppingCart,
  Users,
  LayoutDashboard,
  Film,
  Cog,
  FileText,
  Building,
  Ticket,
  SlidersHorizontal,
  QrCode,
  ShieldCheck,
  CreditCard,
  PanelLeft,
  CalendarClock,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useSession, signOut } from 'next-auth/react';
import type { Locale } from '@/i18n.config';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from 'next-auth';

interface AdminHeaderProps {
  lang: Locale;
  children: React.ReactNode;
}

export function AdminHeader({ lang, children }: { lang: Locale, children: React.ReactNode }) {
  const { data: session } = useSession();
  const user = session?.user as (User & { role: string }) | undefined;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  
  const adminNavLinks = useMemo(() => [
    { href: `/${lang}/admin`, icon: LayoutDashboard, label: 'Dashboard' },
    { href: `/${lang}/admin/users`, icon: Users, label: 'Users' },
    { href: `/${lang}/admin/cinemas`, icon: Building, label: 'Cinemas' },
    { href: `/${lang}/admin/movies`, icon: Film, label: 'Movies' },
    { href: `/${lang}/admin/movies/coming-soon`, icon: CalendarClock, label: 'Coming Soon' },
    { href: `/${lang}/admin/bookings`, icon: Ticket, label: 'Bookings' },
    { href: `/${lang}/admin/transactions`, icon: CreditCard, label: 'Transactions' },
    { href: `/${lang}/admin/cms/pages`, icon: FileText, label: 'CMS Pages' },
    { href: `/${lang}/admin/templates/slider`, icon: SlidersHorizontal, label: 'Slider' },
    { href: `/${lang}/admin/templates/ratings`, icon: ShieldCheck, label: 'PG Ratings' },
    { href: `/${lang}/admin/cms/settings`, icon: Cog, label: 'Site Settings' },
    { href: `/${lang}/admin/scan`, icon: QrCode, label: 'Scan Ticket' },
  ], [lang]);

  const scannerNavLinks = useMemo(() => [
      { href: `/${lang}/admin/scan`, icon: QrCode, label: 'Scan Ticket' },
  ], [lang]);
  
  const navLinks = user?.role === 'admin' ? adminNavLinks : scannerNavLinks;


  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);
  
  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
  };

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden">
            <PanelLeft className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="flex flex-col">
           {children}
        </SheetContent>
      </Sheet>
      <div className="w-full flex-1">
        <Button
            variant="outline"
            className="w-full justify-start text-muted-foreground"
            onClick={() => setOpen(true)}
        >
            <Search className="mr-2 h-4 w-4" />
            Search for a feature...
             <kbd className="pointer-events-none ml-auto hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100 sm:flex">
                <span className="text-xs">⌘</span>K
            </kbd>
        </Button>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" size="icon" className="rounded-full">
            <Avatar>
                <AvatarImage src={user?.image || undefined} />
                <AvatarFallback>{user?.name?.[0].toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="sr-only">Toggle user menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>{user?.name}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => router.push(`/${lang}/profile`)}>Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => signOut({ callbackUrl: `/${lang}/login` })}>
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

       <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Navigation">
            {navLinks.map(link => (
                <CommandItem
                    key={link.href}
                    onSelect={() => runCommand(() => router.push(link.href))}
                >
                    <link.icon className="mr-2 h-4 w-4" />
                    <span>{link.label}</span>
                </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </header>
  );
}
