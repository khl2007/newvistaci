
'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useParams, useRouter } from 'next/navigation';
import type { Locale } from '@/i18n.config';
import { Separator } from '@/components/ui/separator';
import { Loader2 } from 'lucide-react';
import { getEnabledSocialLogins } from './social-actions';
import { signIn, useSession } from 'next-auth/react';


function SocialLogins({ dictionary, lang }: { dictionary: any, lang: Locale }) {
    const [providers, setProviders] = useState<{ google: boolean, facebook: boolean }>({ google: false, facebook: false });

    useEffect(() => {
        getEnabledSocialLogins().then(setProviders);
    }, []);

    const handleSocialLogin = (provider: 'google' | 'facebook') => {
        signIn(provider, { callbackUrl: `/${lang}` });
    };

    if (!providers.google && !providers.facebook) {
        return null;
    }

    return (
        <div className="space-y-4">
            <div className="relative">
                <Separator />
                <span className="absolute left-1/2 -translate-x-1/2 -top-3 bg-background px-2 text-xs text-muted-foreground">
                    {dictionary.orLoginWith}
                </span>
            </div>
            <div className="flex gap-4">
                {providers.google && (
                    <Button variant="outline" className="w-full" onClick={() => handleSocialLogin('google')}>
                        Google
                    </Button>
                )}
                {providers.facebook && (
                    <Button variant="outline" className="w-full" onClick={() => handleSocialLogin('facebook')}>
                        Facebook
                    </Button>
                )}
            </div>
        </div>
    )
}

function SubmitButton({ dictionary, isLoading, onClick }: { dictionary: any, isLoading: boolean, onClick: () => void }) {
  return (
    <Button 
      type="submit" 
      size="lg" 
      className="w-full h-12 text-base" 
      disabled={isLoading}
      onClick={onClick}
    >
      {isLoading ? <Loader2 className="animate-spin" /> : dictionary.loginButton}
    </Button>
  );
}


export function LoginForm({ dictionary }: { dictionary: any }) {
  const { toast } = useToast();
  const params = useParams();
  const router = useRouter();
  const { update } = useSession();
  const lang = params.lang as Locale;
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      console.log('Attempting sign in with:', formData);
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });
      
      console.log('Sign in result:', result);
      
      if (result?.error) {
        toast({
          title: dictionary.errorTitle,
          description: result.error,
          variant: 'destructive',
        });
      } else {
        // Success - update session and redirect
        await update();
        router.push(`/${lang}`);
      }
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: dictionary.errorTitle,
        description: 'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <Label htmlFor="email" className="sr-only">{dictionary.emailLabel}</Label>
                <Input
                id="email"
                name="email"
                type="email"
                placeholder={dictionary.emailLabel}
                required
                className="h-12"
                autoComplete="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                />
            </div>
            <div>
                <Label htmlFor="password" className="sr-only">{dictionary.passwordLabel}</Label>
                <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder={dictionary.passwordLabel}
                    required
                    className="h-12"
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                />
            </div>
            <SubmitButton 
              dictionary={dictionary} 
              isLoading={isLoading} 
              onClick={() => {}} 
            />
        </form>
        <SocialLogins dictionary={dictionary} lang={lang} />
    </div>
  );
}
