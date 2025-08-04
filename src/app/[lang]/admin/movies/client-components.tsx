
'use client';

import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, Loader2 } from 'lucide-react';
import { syncMoviesWithVista } from './actions';
import { syncComingSoonMoviesWithVista } from './coming-soon/actions';
import { useToast } from '@/hooks/use-toast';

export function SyncMoviesButton() {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleSync = () => {
    startTransition(async () => {
      const result = await syncMoviesWithVista();
      if (result?.error) {
        toast({ title: 'Sync Error', description: result.error, variant: 'destructive' });
      } else {
        toast({ title: 'Sync Successful', description: 'Active movie list has been updated.' });
      }
    });
  };

  return (
    <Button onClick={handleSync} disabled={isPending}>
      {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
      Sync Movies
    </Button>
  );
}

export function SyncComingSoonButton() {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleSync = () => {
    startTransition(async () => {
      const result = await syncComingSoonMoviesWithVista();
      if (result?.error) {
        toast({ title: 'Sync Error', description: result.error, variant: 'destructive' });
      } else {
        toast({ title: 'Sync Successful', description: 'Coming soon movie list has been updated.' });
      }
    });
  };

  return (
    <Button onClick={handleSync} disabled={isPending}>
      {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
      Sync Coming Soon
    </Button>
  );
}
