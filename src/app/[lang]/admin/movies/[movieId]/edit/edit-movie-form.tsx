
'use client';

import { useEffect, useState, useActionState, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { updateMovie } from './actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Movie } from '@/lib/db/schema';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import type { Locale } from '@/i18n.config';
import { MediaManager } from '@/components/admin/media-manager';
import { MultiLanguageInput, MultiLanguageArrayInput } from '@/components/admin/multi-language-form';

interface EditMovieFormProps {
  movie: Movie;
  lang: Locale;
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : 'Update Movie'}
    </Button>
  );
}

export function EditMovieForm({ movie, lang }: EditMovieFormProps) {
  const [state, formAction] = useActionState(updateMovie, null);
  const { toast } = useToast();
  const [isMediaManagerOpen, setIsMediaManagerOpen] = useState(false);

  // --- State Management for Controlled Components ---
  const [title, setTitle] = useState(movie.title || {});
  const [description, setDescription] = useState(movie.description || {});
  const [genre, setGenre] = useState(movie.genre || {});
  const [actors, setActors] = useState(movie.actors || {});

  const [rating, setRating] = useState(movie.rating ?? '');
  const [duration, setDuration] = useState(movie.duration ?? '');
  const [posterUrl, setPosterUrl] = useState(movie.posterUrl ?? '');
  const [trailerUrl, setTrailerUrl] = useState(movie.trailerUrl ?? '');
  const [dataAiHint, setDataAiHint] = useState(movie.dataAiHint ?? '');

  useEffect(() => {
    if (state?.error) {
      toast({
        title: 'Error updating movie',
        description: state.error,
        variant: 'destructive',
      });
    }
  }, [state, toast]);
  
  const handleSelectImage = (url: string) => {
    setPosterUrl(url);
    setIsMediaManagerOpen(false);
  };

  return (
    <>
    <form action={formAction}>
      <input type="hidden" name="movieId" value={movie.id} />
      <input type="hidden" name="lang" value={lang} />
      
      {/* Hidden inputs to send JSON data */}
      <input type="hidden" name="title" value={JSON.stringify(title)} />
      <input type="hidden" name="description" value={JSON.stringify(description)} />
      <input type="hidden" name="genre" value={JSON.stringify(genre)} />
      <input type="hidden" name="actors" value={JSON.stringify(actors)} />

      <div className="grid gap-6">
        <MultiLanguageInput
          label="Title"
          value={title}
          onChange={setTitle}
          placeholder="Enter movie title"
          required
        />

        <MultiLanguageInput
          label="Description"
          value={description}
          onChange={setDescription}
          placeholder="Enter movie description"
          multiline
        />

        <MultiLanguageInput
          label="Genre"
          value={genre}
          onChange={setGenre}
          placeholder="Enter movie genre"
        />

        <MultiLanguageArrayInput
          label="Actors"
          value={actors}
          onChange={setActors}
          placeholder="Enter actor names"
          separator=","
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="rating">Rating</Label>
            <Input 
              id="rating" 
              name="rating" 
              value={rating} 
              onChange={e => setRating(e.target.value)} 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="duration">Duration</Label>
            <Input 
              id="duration" 
              name="duration" 
              value={duration} 
              onChange={e => setDuration(e.target.value)} 
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="posterUrlDisplay">
            Poster URL
          </Label>
          <div className="flex gap-2">
            <Input 
              id="posterUrlDisplay" 
              name="posterUrl" 
              value={posterUrl} 
              onChange={e => setPosterUrl(e.target.value)} 
            />
            <Button type="button" variant="outline" onClick={() => setIsMediaManagerOpen(true)}>
              Browse
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="trailerUrl">Trailer URL</Label>
          <Input 
            id="trailerUrl" 
            name="trailerUrl" 
            value={trailerUrl} 
            onChange={e => setTrailerUrl(e.target.value)} 
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="dataAiHint">AI Data Hint</Label>
          <Textarea 
            id="dataAiHint" 
            name="dataAiHint" 
            value={dataAiHint} 
            onChange={e => setDataAiHint(e.target.value)} 
            placeholder="Additional data for AI processing..."
          />
        </div>

        <div className="flex justify-end">
          <SubmitButton />
        </div>
      </div>
    </form>

    <MediaManager
      isOpen={isMediaManagerOpen}
      onClose={() => setIsMediaManagerOpen(false)}
      onSelectImage={handleSelectImage}
    />
    </>
  );
}
