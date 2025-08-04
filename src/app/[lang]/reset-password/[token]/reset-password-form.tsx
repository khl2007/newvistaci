'use client';

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useParams, useRouter } from 'next/navigation';
import type { Locale } from '@/i18n.config';
import { Loader2 } from 'lucide-react';
import { resetPassword } from './actions';

function SubmitButton({ dictionary }: { dictionary: any }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : dictionary.submitButton}
    </Button>
  );
}

export function ResetPasswordForm({ dictionary, token }: { dictionary: any, token: string }) {
  const { toast } = useToast();
  const params = useParams();
  const router = useRouter();
  const lang = params.lang as Locale;
  const [state, formAction] = useActionState(resetPassword, null);

  useEffect(() => {
    if (state?.error) {
       toast({
        title: dictionary.errorTitle,
        description: state.error,
        variant: 'destructive',
      });
    }
    if (state?.success) {
      toast({
        title: dictionary.successTitle,
        description: dictionary.successDescription,
      });
      router.push(`/${lang}/login`);
    }
  }, [state, toast, dictionary, lang, router]);

  return (
    <form action={formAction} className="space-y-4">
        <input type="hidden" name="token" value={token} />
        <div>
            <Label htmlFor="password" className="sr-only">{dictionary.passwordLabel}</Label>
            <Input
                id="password"
                name="password"
                type="password"
                placeholder={dictionary.passwordLabel}
                required
                className="h-12"
            />
        </div>
        <div>
            <Label htmlFor="password_confirmation" className="sr-only">{dictionary.confirmPasswordLabel}</Label>
            <Input
                id="password_confirmation"
                name="password_confirmation"
                type="password"
                placeholder={dictionary.confirmPasswordLabel}
                required
                className="h-12"
            />
        </div>
        <SubmitButton dictionary={dictionary} />
    </form>
  );
}
