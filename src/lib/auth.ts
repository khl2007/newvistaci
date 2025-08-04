
import NextAuth from 'next-auth';
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from '@/lib/db';
import { userTable } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import type { User } from '@/lib/db/schema';
import type { NextAuthConfig } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcryptjs from 'bcryptjs';

// This is the base config that is safe to run in the Edge runtime.
// It does NOT include providers that rely on Node.js APIs.
export const authConfig = {
    adapter: DrizzleAdapter(db),
    providers: [
        Credentials({
            name: 'Credentials',
            credentials: {
                email: { label: "Email", type: "text" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                try {
                    console.log('Authorizing credentials...');
                    if (!credentials?.email || !credentials.password) {
                        console.log('Missing credentials');
                        return null;
                    }
                    const email = credentials.email as string;
                    const password = credentials.password as string;
                    
                    console.log('Searching for user with email:', email);
                    const user = await db.query.userTable.findFirst({ 
                        where: eq(userTable.email, email) 
                    });
                    console.log('User found:', !!user, user ? { id: user.id, email: user.email, hasPassword: !!user.hashedPassword } : null);
                    
                    if (!user || !user.hashedPassword) {
                        console.log('No user or no password');
                        return null;
                    }
                    
                    const isValidPassword = await bcryptjs.compare(password, user.hashedPassword);
                    console.log('Password valid:', isValidPassword);
                    
                    if (isValidPassword) {
                        console.log('Returning user for authentication:', { id: user.id, email: user.email });
                        return user;
                    } else {
                        console.log('Invalid password');
                        return null;
                    }
                } catch (error) {
                    console.error('Auth error:', error);
                    return null;
                }
            },
        }),
    ],
    debug: process.env.NODE_ENV === 'development',
    trustHost: true,
    useSecureCookies: process.env.NODE_ENV === 'production',
    session: {
        strategy: 'jwt',
    },
    callbacks: {
        async jwt({ token, user }) {
            try {
                console.log('JWT callback:', { hasUser: !!user, tokenId: token.id, tokenEmail: token.email });
                if (user) {
                    const dbUser = user as User;
                    token.id = dbUser.id;
                    token.email = dbUser.email;
                    token.name = dbUser.name;
                    token.role = dbUser.role;
                    console.log('JWT token updated with user data:', { id: token.id, email: token.email });
                }
                return token;
            } catch (error) {
                console.error('JWT callback error:', error);
                return token;
            }
        },
        async session({ session, token }) {
            try {
                console.log('Session callback:', { tokenId: token.id, hasSessionUser: !!session.user });
                
                // For now, just return the session with token data
                if (token.id && session.user) {
                    session.user.id = token.id as string;
                    session.user.email = token.email as string;
                    session.user.name = token.name as string;
                    (session.user as any).role = token.role as string;
                    console.log('Session updated with token data');
                }
                return session;
            } catch (error) {
                console.error('Session callback error:', error);
                return session;
            }
        },
    },
    events: {
        signIn: async ({ user }) => {
            try {
                if (user.id) {
                    await db.update(userTable).set({ lastLogin: new Date() }).where(eq(userTable.id, user.id));
                }
            } catch (error) {
                console.error('SignIn event error:', error);
            }
        },
    },
    pages: {
        signIn: '/login',
        verifyRequest: '/verify-request',
    },
    secret: process.env.AUTH_SECRET,
} satisfies NextAuthConfig;

// The `auth` function is exported from here and used in the middleware.
// It uses the safe, base `authConfig` without Node.js-dependent providers.
export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
