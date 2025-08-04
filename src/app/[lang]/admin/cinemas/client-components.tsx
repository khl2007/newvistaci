
'use client';

import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { RefreshCw, Loader2 } from 'lucide-react';
import { syncCinemasWithVista, toggleCinemaStatus } from './actions';
import { useToast } from '@/hooks/use-toast';

export function SyncButton() {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleSync = () => {
    startTransition(async () => {
      const result = await syncCinemasWithVista();
      if (result?.error) {
        toast({ title: 'Sync Error', description: result.error, variant: 'destructive' });
      } else {
        toast({ title: 'Sync Successful', description: 'Cinema list has been updated.' });
      }
    });
  };

  return (
    <Button onClick={handleSync} disabled={isPending}>
      {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
      Sync with Vista
    </Button>
  );
}


interface ToggleSwitchProps {
    cinemaId: string;
    isEnabled: boolean;
}

export function ToggleSwitch({ cinemaId, isEnabled }: ToggleSwitchProps) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const handleToggle = () => {
        startTransition(async () => {
            const result = await toggleCinemaStatus(cinemaId, isEnabled);
            if (result?.error) {
                toast({ title: 'Error', description: result.error, variant: 'destructive' });
            }
        });
    };

    return (
        <Switch
            checked={isEnabled}
            onCheckedChange={handleToggle}
            disabled={isPending}
            aria-label="Toggle cinema status"
        />
    )
}
