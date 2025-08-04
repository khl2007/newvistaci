'use server';

import { signIn } from '@/lib/auth';
import type { ActionResult } from '@/lib/form';
import type { Locale } from '@/i18n.config';
import { AuthError } from 'next-auth';

export async function login(
    _prevState: any,
    formData: FormData
): Promise<ActionResult & { successUrl?: string }> {
  console.log('Login action called');
  const email = formData.get('email');
  const password = formData.get('password');
  const lang = formData.get('lang') as Locale;

  console.log('Form data:', { email: typeof email, password: typeof password, lang });

  if (typeof email !== 'string' || email.length < 3) {
    console.log('Invalid email');
    return { error: 'Invalid email' };
  }
   if (typeof password !== 'string' || password.length < 6) {
    console.log('Invalid password');
    return { error: 'Password must be at least 6 characters' };
  }
  
  try {
      console.log('Attempting sign in...');
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });
      
      console.log('Sign in result:', result);
      
      // Check if sign in was successful
      if (result?.error) {
        console.log('Sign in failed:', result.error);
        return { error: result.error };
      }
      
      // If we get here, the sign in was successful
      console.log('Sign in successful');
      return { success: true, successUrl: `/${lang}` };

  } catch(error) {
      console.error('Login error:', error);
      if (error instanceof AuthError) {
          switch(error.type) {
              case 'CredentialsSignin':
                return { error: 'Incorrect email or password' };
              default:
                return { error: 'An unknown authentication error occurred.' };
          }
      }
      // Re-throw other errors for Next.js to handle
      throw error;
  }
}
