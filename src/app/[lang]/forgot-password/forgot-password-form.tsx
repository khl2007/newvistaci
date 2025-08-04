'use client';

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useParams } from 'next/navigation';
import type { Locale } from '@/i18n.config';
import { Loader2 } from 'lucide-react';
import { requestPasswordReset } from './actions';

function SubmitButton({ dictionary }: { dictionary: any }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : dictionary.submitButton}
    </Button>
  );
}

export function ForgotPasswordForm({ dictionary }: { dictionary: any }) {
  const { toast } = useToast();
  const params = useParams();
  const lang = params.lang as Locale;
  const [state, formAction] = useActionState(requestPasswordReset, null);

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
    }
  }, [state, toast, dictionary]);

  return (
    <form action={formAction} className="space-y-4">
        <input type="hidden" name="lang" value={lang} />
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
            />
        </div>
        <SubmitButton dictionary={dictionary} />
    </form>
  );
}
