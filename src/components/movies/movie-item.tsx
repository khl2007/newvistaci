'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, Clock, Play, Calendar, Users } from 'lucide-react';
import type { Movie } from '@/lib/db/schema';
import type { Locale } from '@/i18n.config';
import { getDictionaryText } from '@/lib/dictionary-utils';

interface MovieItemProps {
  movie: Movie;
  lang: Locale;
}

export function MovieItem({ movie, lang }: MovieItemProps) {
  const title = movie.title?.[lang] || movie.title?.['en'] || 'Untitled Movie';
  const description = movie.description?.[lang] || movie.description?.['en'] || '';
  const rating = getDictionaryText(movie.rating, '');
  const genre = getDictionaryText(movie.genre, '');
  const duration = getDictionaryText(movie.duration, '');

  return (
    <Link href={`/${lang}/movies/${movie.id}`} className="block group">
      <Card className="relative overflow-hidden bg-gradient-to-br from-white/80 via-white/60 to-white/40 dark:from-gray-900/80 dark:via-gray-800/60 dark:to-gray-900/40 backdrop-blur-xl border border-white/20 dark:border-gray-700/30 shadow-lg hover:shadow-2xl hover:shadow-primary/20 transition-all duration-700 group-hover:scale-[1.02] group-hover:border-primary/40 rounded-2xl">
        {/* Background Glow Effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        
        <CardContent className="p-0 relative z-10">
          {/* Movie Poster Container */}
          <div className="relative aspect-[2/3] overflow-hidden rounded-t-2xl">
            <Image
              src={movie.posterUrl!}
              alt={`Poster for ${title}`}
              fill
              className="object-cover transition-all duration-700 group-hover:scale-110 group-hover:rotate-1"
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
              data-ai-hint={movie.dataAiHint!}
            />
            
            {/* Sophisticated Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" />
            
            {/* Top Badges Container */}
            <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
              {/* Rating Badge */}
              {rating && (
                <Badge 
                  className="px-2 py-1 text-xs font-medium bg-black/80 backdrop-blur-md text-white border-white/20 hover:bg-black/90 transition-all duration-300 rounded-full"
                >
                  <Star className="w-3 h-3 mr-1 text-yellow-400 fill-current" />
                  {rating}
                </Badge>
              )}
              
              {/* Duration Badge */}
              {duration && (
                <Badge 
                  className="px-2 py-1 text-xs font-medium bg-black/80 backdrop-blur-md text-white border-white/20 hover:bg-black/90 transition-all duration-300 rounded-full"
                >
                  <Clock className="w-3 h-3 mr-1" />
                  {duration}m
                </Badge>
              )}
            </div>
            
            {/* Play Button Overlay */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
              <div className="w-16 h-16 bg-gradient-to-r from-primary via-primary/90 to-primary/80 rounded-full flex items-center justify-center shadow-2xl backdrop-blur-sm border border-white/20 transform scale-75 group-hover:scale-100 transition-transform duration-300">
                <Play className="w-7 h-7 text-white ml-1" />
              </div>
            </div>
            
            {/* Bottom Info Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500">
              <div className="space-y-2">
                <h3 className="font-bold text-white text-sm leading-tight line-clamp-2">
                  {title}
                </h3>
                {genre && (
                  <p className="text-xs text-gray-300 line-clamp-1">
                    {genre}
                  </p>
                )}
              </div>
            </div>
          </div>
          
          {/* Movie Info Section */}
          <div className="p-4 space-y-3">
            {/* Title */}
            <h3 className="font-bold text-base leading-tight line-clamp-2 group-hover:text-primary transition-colors duration-300 text-gray-900 dark:text-gray-100">
              {title}
            </h3>
            
            {/* Genre and Rating Row */}
            <div className="flex items-center justify-between">
              {genre && (
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-1 flex-1">
                  {genre}
                </p>
              )}
              
              {rating && (
                <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/20 px-2 py-1 rounded-full">
                  <Star className="w-3 h-3 text-yellow-500 fill-current" />
                  <span className="text-xs font-medium text-yellow-700 dark:text-yellow-300">
                    {rating}/10
                  </span>
                </div>
              )}
            </div>
            
            {/* Description Preview */}
            {description && (
              <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                {description}
              </p>
            )}
            
            {/* Action Button */}
            <Button 
              size="sm" 
              className="w-full mt-3 bg-gradient-to-r from-primary via-primary/90 to-primary/80 hover:from-primary/90 hover:via-primary hover:to-primary/90 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform translate-y-1 group-hover:translate-y-0 rounded-xl"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Book Now
            </Button>
          </div>
        </CardContent>
        
        {/* Subtle Border Glow */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/20 via-transparent to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
      </Card>
    </Link>
  );
}
