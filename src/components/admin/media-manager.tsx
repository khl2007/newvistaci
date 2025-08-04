
'use client';

import { useState, useEffect, useCallback, ChangeEvent } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UploadCloud } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface MediaManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (url: string) => void;
}

export function MediaManager({ isOpen, onClose, onSelectImage }: MediaManagerProps) {
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchImages = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/media');
      if (!res.ok) throw new Error('Failed to fetch images');
      const data = await res.json();
      setImages(data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Could not load images from the server.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (isOpen) {
      fetchImages();
    }
  }, [isOpen, fetchImages]);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });
      
      const responseData = await res.json();

      if (!res.ok || !responseData.success) {
        throw new Error(responseData.error || 'Upload failed');
      }
      
      // Add the new URL to the beginning of the images array
      setImages(prev => [responseData.url, ...prev]);
      toast({
        title: 'Success',
        description: 'Image uploaded successfully.',
      });
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      toast({
        title: 'Upload Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSelect = () => {
    if (selectedImage) {
        onSelectImage(selectedImage);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Media Manager</DialogTitle>
        </DialogHeader>
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 overflow-y-auto p-4 border rounded-md">
           <div className="col-span-1">
             <label htmlFor="file-upload" className="cursor-pointer relative border-2 border-dashed rounded-lg h-32 sm:h-40 flex flex-col items-center justify-center text-muted-foreground hover:bg-accent">
                {isUploading ? (
                    <Loader2 className="animate-spin" />
                ) : (
                    <>
                        <UploadCloud className="w-8 h-8" />
                        <span className="text-sm text-center">Upload Image</span>
                    </>
                )}
             </label>
             <Input id="file-upload" type="file" className="hidden" onChange={handleFileChange} disabled={isUploading} accept="image/*" />
           </div>
           {isLoading ? (
             <div className="col-span-4 flex items-center justify-center">
                <Loader2 className="animate-spin" />
             </div>
           ) : (
            images.map((url, index) => (
                <div key={`${url}-${index}`} className="relative aspect-square cursor-pointer group" onClick={() => setSelectedImage(url)}>
                    <Image src={url} alt="" fill className="object-cover rounded-md"/>
                    {selectedImage === url && (
                        <div className="absolute inset-0 bg-black/50 ring-4 ring-primary rounded-md" />
                    )}
                </div>
            ))
           )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSelect} disabled={!selectedImage}>Select Image</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
