'use client';

import { Button } from "@/components/ui/button";
import Link from "next/link";
import type { Locale } from "@/i18n.config";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { Skeleton } from "../ui/skeleton";
import { User, LogOut } from "lucide-react";

function AuthButtons({ lang, dictionary }: { lang: Locale, dictionary: any }) {
    const { data: session, status } = useSession();
    const user = session?.user;

    if (status === "loading") {
        return <Skeleton className="h-10 w-24" />;
    }

    if (user) {
        return (
            <div className="flex items-center gap-3">
                <Link href={`/${lang}/profile`}>
                    <Button variant="ghost" className="flex items-center gap-2 hover:bg-accent/50 transition-colors duration-200">
                        <User className="h-4 w-4" />
                        <span className="hidden sm:inline">{user.name}</span>
                    </Button>
                </Link>
                <Button 
                    onClick={async () => {
                        try {
                            const response = await fetch('/api/logout', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                },
                            });
                            
                            if (response.ok) {
                                window.location.href = `/${lang}`;
                            } else {
                                throw new Error('Logout failed');
                            }
                        } catch (error) {
                            console.error('Logout error:', error);
                            window.location.href = `/${lang}`;
                        }
                    }} 
                    variant="outline" 
                    size="sm"
                    className="flex items-center gap-2 hover:bg-destructive/10 hover:text-destructive transition-colors duration-200"
                >
                    <LogOut className="h-4 w-4" />
                    <span className="hidden sm:inline">{dictionary.logout}</span>
                </Button>
            </div>
        )
    }

    return (
        <div className="flex items-center gap-2">
            <Link href={`/${lang}/signup`} passHref>
                <Button className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-md hover:shadow-lg transition-all duration-200">
                    {dictionary.signUp}
                </Button>
            </Link>
            <Link href={`/${lang}/login`} passHref>
                <Button variant="ghost" className="text-foreground hover:bg-accent/50 transition-colors duration-200">
                    {dictionary.login}
                </Button>
            </Link>
        </div>
    )
}

export { AuthButtons }; 