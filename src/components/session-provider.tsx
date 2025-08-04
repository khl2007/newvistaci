
'use client';

import { SessionProvider } from "next-auth/react";
import type { Session } from 'next-auth';

export default function NextAuthProvider({
  children,
  session,
}: {
  children: React.ReactNode;
  session?: Session | null; // Allow session to be null
}) {
  console.log('SessionProvider session:', { hasSession: !!session, userId: session?.user?.id });
  return <SessionProvider session={session}>{children}</SessionProvider>;
}
