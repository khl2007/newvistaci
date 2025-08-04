
'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { saveSlide } from './actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import type { Slide, Movie } from '@/lib/db/schema';
import { MediaManager } from '@/components/admin/media-manager';
import { useRouter } from 'next/navigation';
import type { Locale } from '@/i18n.config';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { i18n } from '@/i18n.config';

type MovieForSelection = Pick<Movie, 'id' | 'title' | 'posterUrl' | 'description'>;

interface SlideFormProps {
    slide: Partial<Slide> | null;
    movies: MovieForSelection[];
    lang: Locale;
}

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : 'Save Slide'}
        </Button>
    )
}

export function SlideForm({ slide, movies, lang }: SlideFormProps) {
    const [state, formAction] = useActionState(saveSlide, null);
    const { toast } = useToast();
    const router = useRouter();
    const [isMediaManagerOpen, setIsMediaManagerOpen] = useState(false);
    
    // Form state
    const [selectedMovieId, setSelectedMovieId] = useState(slide?.movieId || null);
    const [imageUrl, setImageUrl] = useState(slide?.imageUrl || '');
    const [title, setTitle] = useState<Record<string, string>>(slide?.title || {});
    const [description, setDescription] = useState<Record<string, string>>(slide?.description || {});

    const handleClose = () => {
        router.push(`/${lang}/admin/templates/slider`);
    };

    useEffect(() => {
        if (state?.error) {
            toast({ title: 'Error', description: state.error, variant: 'destructive' });
        } else if (state?.success) {
            toast({ title: 'Success', description: 'Slide saved successfully.' });
            handleClose();
        }
    }, [state, toast]);
    
    const handleMovieSelect = (movieId: string) => {
        const movie = movies.find(m => m.id === movieId);
        if (movie) {
            setSelectedMovieId(movie.id);
            // Pre-fill fields if they are empty
            setTitle(current => Object.keys(current).length === 0 ? movie.title : current);
            setDescription(current => Object.keys(current).length === 0 ? (movie.description || {}) : current);
            setImageUrl(current => current || movie.posterUrl || '');
        }
    };

    const handleSelectImage = (url: string) => {
        setImageUrl(url);
        setIsMediaManagerOpen(false);
    };

    const handleTextChange = (langCode: string, field: 'title' | 'description', value: string) => {
        if (field === 'title') {
            setTitle(prev => ({ ...prev, [langCode]: value }));
        } else {
            setDescription(prev => ({ ...prev, [langCode]: value }));
        }
    };

    return (
        <>
        <Dialog open={true} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>{slide?.id ? 'Edit Slide' : 'Create New Slide'}</DialogTitle>
                    <DialogDescription>Fill in the details for your slider.</DialogDescription>
                </DialogHeader>
                <form action={formAction} className="grid gap-4 py-4">
                    <input type="hidden" name="slideId" value={slide?.id || ''} />
                    <input type="hidden" name="imageUrl" value={imageUrl} />
                    <input type="hidden" name="title" value={JSON.stringify(title)} />
                    <input type="hidden" name="description" value={JSON.stringify(description)} />
                    
                    <div>
                        <Label>Base on Movie (Optional)</Label>
                        <Select onValueChange={handleMovieSelect} defaultValue={selectedMovieId || undefined}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a movie to pre-fill" />
                            </SelectTrigger>
                            <SelectContent>
                                {movies.map(movie => (
                                    <SelectItem key={movie.id} value={movie.id}>
                                        {movie.title[lang] || movie.title['en'] || 'Untitled'}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <input type="hidden" name="movieId" value={selectedMovieId || ''} />
                    </div>
                    
                    <div>
                        <Label htmlFor="imageUrlDisplay">Image URL</Label>
                        <div className="flex gap-2">
                            <Input id="imageUrlDisplay" value={imageUrl} onChange={e => setImageUrl(e.target.value)} />
                            <Button type="button" variant="outline" onClick={() => setIsMediaManagerOpen(true)}>Browse</Button>
                        </div>
                    </div>

                    <Tabs defaultValue={i18n.defaultLocale} className="w-full">
                        <TabsList className="grid w-full" style={{gridTemplateColumns: `repeat(${i18n.locales.length}, 1fr)`}}>
                           {i18n.locales.map(locale => {
                             const langConfig = i18n.languages[locale as keyof typeof i18n.languages];
                             return (
                               <TabsTrigger key={`slider-${locale}`} value={locale}>
                                 {langConfig?.nativeName || locale}
                               </TabsTrigger>
                             );
                           })}
                        </TabsList>
                        {i18n.locales.map(locale => {
                          const langConfig = i18n.languages[locale as keyof typeof i18n.languages];
                          const isRTL = langConfig?.rtl || false;
                          
                          return (
                            <TabsContent key={`slider-content-${locale}`} value={locale} className="mt-4 space-y-4">
                                <div>
                                    <Label htmlFor={`title-${locale}`}>Title ({langConfig?.name || locale})</Label>
                                    <Input 
                                      id={`title-${locale}`} 
                                      value={title[locale] || ''} 
                                      onChange={e => handleTextChange(locale, 'title', e.target.value)}
                                      dir={isRTL ? 'rtl' : 'ltr'}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor={`description-${locale}`}>Description ({langConfig?.name || locale})</Label>
                                    <Textarea 
                                      id={`description-${locale}`} 
                                      value={description[locale] || ''} 
                                      onChange={e => handleTextChange(locale, 'description', e.target.value)}
                                      dir={isRTL ? 'rtl' : 'ltr'}
                                    />
                                </div>
                            </TabsContent>
                          );
                        })}
                    </Tabs>

                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={handleClose}>Cancel</Button>
                        <SubmitButton />
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
        <MediaManager
            isOpen={isMediaManagerOpen}
            onClose={() => setIsMediaManagerOpen(false)}
            onSelectImage={handleSelectImage}
        />
        </>
    )
}
