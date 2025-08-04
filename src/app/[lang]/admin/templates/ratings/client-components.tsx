
'use client';

import { useState, useEffect, useActionState, useCallback } from 'react';
import { useFormStatus } from 'react-dom';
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
import { savePgRating } from './actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import type { PgRating } from '@/lib/db/schema';
import { MediaManager } from '@/components/admin/media-manager';
import { useRouter } from 'next/navigation';
import type { Locale } from '@/i18n.config';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface RatingFormProps {
    rating: Partial<PgRating> | null;
    languages: { code: string; name: string }[];
    lang: Locale;
}

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : 'Save Rating'}
        </Button>
    )
}

export function RatingForm({ rating, languages = [], lang }: RatingFormProps) {
    const [state, formAction] = useActionState(savePgRating, null);
    const { toast } = useToast();
    const router = useRouter();
    const [isMediaManagerOpen, setIsMediaManagerOpen] = useState(false);
    
    // Form state
    const [imageUrl, setImageUrl] = useState(rating?.imageUrl || '');
    const [title, setTitle] = useState<Record<string, string>>(rating?.title || {});
    const [description, setDescription] = useState<Record<string, string>>(rating?.description || {});

    const handleClose = useCallback(() => {
        router.push(`/${lang}/admin/templates/ratings`);
    }, [router, lang]);

    useEffect(() => {
        if (state?.error) {
            toast({ title: 'Error', description: state.error, variant: 'destructive' });
        } else if (state?.success) {
            toast({ title: 'Success', description: 'Rating saved successfully.' });
            handleClose();
        }
    }, [state, toast, handleClose]);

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
                    <DialogTitle>{rating?.id ? 'Edit Rating' : 'Create New Rating'}</DialogTitle>
                    <DialogDescription>Fill in the details for the parental guidance rating.</DialogDescription>
                </DialogHeader>
                <form action={formAction} className="grid gap-4 py-4">
                    <input type="hidden" name="ratingId" value={rating?.id || ''} />
                    <input type="hidden" name="imageUrl" value={imageUrl} />
                    <input type="hidden" name="title" value={JSON.stringify(title)} />
                    <input type="hidden" name="description" value={JSON.stringify(description)} />
                    
                     <div>
                        <Label htmlFor="ratingCode">Rating Code</Label>
                        <Input id="ratingCode" name="ratingCode" defaultValue={rating?.ratingCode} placeholder="e.g., R18" required />
                    </div>

                    <div>
                        <Label htmlFor="imageUrlDisplay">Logo URL</Label>
                        <div className="flex gap-2">
                            <Input id="imageUrlDisplay" value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="/uploads/pg13.png" />
                            <Button type="button" variant="outline" onClick={() => setIsMediaManagerOpen(true)}>Browse</Button>
                        </div>
                    </div>

                    <Tabs defaultValue={languages[0]?.code || 'en'} className="w-full">
                        <TabsList className="grid w-full" style={{gridTemplateColumns: `repeat(${languages.length || 1}, 1fr)`}}>
                           {languages.map(l => <TabsTrigger key={l.code} value={l.code}>{l.name}</TabsTrigger>)}
                        </TabsList>
                        {languages.map(l => (
                            <TabsContent key={l.code} value={l.code} className="mt-4 space-y-4">
                                <div>
                                    <Label htmlFor={`title-${l.code}`}>Title ({l.name})</Label>
                                    <Input id={`title-${l.code}`} value={title[l.code] || ''} onChange={e => handleTextChange(l.code, 'title', e.target.value)} required />
                                </div>
                                <div>
                                    <Label htmlFor={`description-${l.code}`}>Description ({l.name})</Label>
                                    <Textarea id={`description-${l.code}`} value={description[l.code] || ''} onChange={e => handleTextChange(l.code, 'description', e.target.value)} required />
                                </div>
                            </TabsContent>
                        ))}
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
