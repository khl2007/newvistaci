
'use client';

import { useState, useEffect } from 'react';
import type { Slide } from '@/lib/db/schema';
import type { Locale } from '@/i18n.config';
import { getSlides } from '@/app/[lang]/admin/templates/slider/actions';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Play, Star, Clock, Calendar } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

async function fetchSlides() {
    // This is a server action, so it can be called from the client
    return getSlides();
}

export function HeroSlider({ lang }: { lang: Locale }) {
    const [slides, setSlides] = useState<Slide[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchSlides().then(data => {
            setSlides(data as Slide[]);
            setIsLoading(false);
        });
    }, []);

    if (isLoading) {
        return (
            <div className="relative w-full aspect-[16/7] rounded-2xl overflow-hidden">
                <Skeleton className="w-full h-full" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            </div>
        );
    }
    
    if (slides.length === 0) {
        return null; // Don't render anything if there are no slides
    }

    return (
        <Carousel
            opts={{
                loop: true,
                align: "start",
            }}
            className="w-full group"
        >
            <CarouselContent>
                {slides.map((slide) => {
                    const title = slide.title?.[lang] || slide.title?.['en'] || '';
                    const description = slide.description?.[lang] || slide.description?.['en'] || '';
                    return (
                        <CarouselItem key={slide.id}>
                            <div className="relative aspect-[16/7] rounded-2xl overflow-hidden bg-gradient-to-br from-card/50 to-card/30 border border-border/30 shadow-2xl">
                                {/* Background Image */}
                                <Image
                                    src={slide.imageUrl}
                                    alt={title || 'Slider image'}
                                    fill
                                    className="object-cover"
                                    priority
                                />
                                
                                {/* Enhanced Gradient Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                                <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent" />
                                
                                {/* Content */}
                                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 lg:p-12">
                                    <div className="max-w-2xl space-y-4">
                                        {/* Badges */}
                                        <div className="flex items-center gap-3">
                                            <Badge className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-0 shadow-lg">
                                                <Star className="w-3 h-3 mr-1" />
                                                Featured
                                            </Badge>
                                            {slide.movieId && (
                                                <Badge variant="secondary" className="bg-white/20 backdrop-blur-sm border-white/30">
                                                    <Calendar className="w-3 h-3 mr-1" />
                                                    Now Showing
                                                </Badge>
                                            )}
                                        </div>
                                        
                                        {/* Title */}
                                        <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white leading-tight">
                                            {title}
                                        </h2>
                                        
                                        {/* Description */}
                                        <p className="text-sm md:text-base text-white/90 max-w-xl leading-relaxed">
                                            {description}
                                        </p>
                                        
                                        {/* Action Buttons */}
                                        <div className="flex items-center gap-4 pt-2">
                                            {slide.movieId && (
                                                <Link href={`/${lang}/movies/${slide.movieId}`}>
                                                    <Button 
                                                        size="lg" 
                                                        className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-300 group/btn"
                                                    >
                                                        <Play className="w-4 h-4 mr-2 group-hover/btn:scale-110 transition-transform duration-200" />
                                                        Book Now
                                                    </Button>
                                                </Link>
                                            )}
                                            
                                            <Button 
                                                variant="outline" 
                                                size="lg"
                                                className="bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20 hover:border-white/50 transition-all duration-300"
                                            >
                                                Learn More
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Decorative Elements */}
                                <div className="absolute top-6 right-6 opacity-20">
                                    <div className="w-24 h-24 bg-gradient-to-br from-primary/30 to-primary/10 rounded-full blur-xl" />
                                </div>
                                
                                <div className="absolute bottom-6 right-6 opacity-10">
                                    <div className="w-32 h-32 bg-gradient-to-br from-secondary/30 to-secondary/10 rounded-full blur-xl" />
                                </div>
                            </div>
                        </CarouselItem>
                    )
                })}
            </CarouselContent>
            
            {/* Enhanced Navigation Buttons */}
            <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20 hover:border-white/50 transition-all duration-300 opacity-0 group-hover:opacity-100" />
            <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20 hover:border-white/50 transition-all duration-300 opacity-0 group-hover:opacity-100" />
            
            {/* Progress Indicators */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {slides.map((_, index) => (
                    <div
                        key={index}
                        className="w-2 h-2 rounded-full bg-white/30 hover:bg-white/50 transition-colors duration-300 cursor-pointer"
                    />
                ))}
            </div>
        </Carousel>
    );
}
