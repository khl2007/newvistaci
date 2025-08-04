'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, Clock, Play, Calendar, Heart, Share2, Eye } from 'lucide-react';
import type { Movie } from '@/lib/db/schema';
import type { Locale } from '@/i18n.config';
import { getDictionaryText } from '@/lib/dictionary-utils';
import { useState } from 'react';

interface MovieCardModernProps {
  movie: Movie;
  lang: Locale;
  variant?: 'default' | 'featured' | 'compact';
  showActions?: boolean;
}

export function MovieCardModern({ 
  movie, 
  lang, 
  variant = 'default',
  showActions = false 
}: MovieCardModernProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  const title = movie.title?.[lang] || movie.title?.['en'] || 'Untitled Movie';
  const description = movie.description?.[lang] || movie.description?.['en'] || '';
  const rating = getDictionaryText(movie.rating, '');
  const genre = getDictionaryText(movie.genre, '');
  const duration = getDictionaryText(movie.duration, '');

  const isCompact = variant === 'compact';
  const isFeatured = variant === 'featured';

  return (
    <div 
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={`/${lang}/movies/${movie.id}`} className="block">
        <Card className={`
          relative overflow-hidden transition-all duration-700 ease-out
          ${isFeatured 
            ? 'bg-gradient-to-br from-primary/10 via-primary/5 to-secondary/10 border-primary/30 shadow-glow-lg' 
            : 'bg-gradient-to-br from-white/90 via-white/70 to-white/50 dark:from-gray-900/90 dark:via-gray-800/70 dark:to-gray-900/50'
          }
          backdrop-blur-xl border border-white/30 dark:border-gray-700/40 
          shadow-lg hover:shadow-2xl hover:shadow-primary/20 
          group-hover:scale-[1.02] group-hover:border-primary/50 
          rounded-3xl
          ${isCompact ? 'h-80' : 'h-96'}
        `}>
          {/* Animated Background Glow */}
          <div className={`
            absolute inset-0 transition-all duration-700
            ${isFeatured 
              ? 'bg-gradient-to-br from-primary/20 via-transparent to-secondary/20' 
              : 'bg-gradient-to-br from-primary/10 via-transparent to-primary/5'
            }
            opacity-0 group-hover:opacity-100
          `} />
          
          {/* Floating Particles Effect */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-4 left-4 w-2 h-2 bg-primary/30 rounded-full animate-pulse" />
            <div className="absolute top-8 right-6 w-1 h-1 bg-secondary/40 rounded-full animate-pulse delay-300" />
            <div className="absolute bottom-6 left-8 w-1.5 h-1.5 bg-primary/20 rounded-full animate-pulse delay-500" />
          </div>
          
          <CardContent className="p-0 relative z-10 h-full flex flex-col">
            {/* Movie Poster Container */}
            <div className={`
              relative overflow-hidden rounded-t-3xl
              ${isCompact ? 'h-48' : 'h-56'}
            `}>
              <Image
                src={movie.posterUrl!}
                alt={`Poster for ${title}`}
                fill
                className="object-cover transition-all duration-700 group-hover:scale-110 group-hover:rotate-1"
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
                data-ai-hint={movie.dataAiHint!}
              />
              
              {/* Dynamic Gradient Overlay */}
              <div className={`
                absolute inset-0 transition-all duration-500
                ${isFeatured 
                  ? 'bg-gradient-to-t from-black/95 via-black/40 to-transparent' 
                  : 'bg-gradient-to-t from-black/90 via-black/30 to-transparent'
                }
                opacity-0 group-hover:opacity-100
              `} />
              
              {/* Top Badges Container */}
              <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                {/* Rating Badge */}
                {rating && (
                  <Badge className="
                    px-3 py-1.5 text-xs font-semibold 
                    bg-gradient-to-r from-yellow-500/90 to-yellow-600/90 
                    backdrop-blur-md text-white border-yellow-400/30 
                    hover:from-yellow-500 hover:to-yellow-600 
                    transition-all duration-300 rounded-full shadow-lg
                  ">
                    <Star className="w-3 h-3 mr-1 fill-current" />
                    {rating}
                  </Badge>
                )}
                
                {/* Duration Badge */}
                {duration && (
                  <Badge className="
                    px-3 py-1.5 text-xs font-semibold 
                    bg-gradient-to-r from-blue-500/90 to-blue-600/90 
                    backdrop-blur-md text-white border-blue-400/30 
                    hover:from-blue-500 hover:to-blue-600 
                    transition-all duration-300 rounded-full shadow-lg
                  ">
                    <Clock className="w-3 h-3 mr-1" />
                    {duration}m
                  </Badge>
                )}
              </div>
              
              {/* Action Buttons Overlay */}
              {showActions && (
                <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-500">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="w-8 h-8 p-0 bg-black/50 backdrop-blur-sm border-white/20 hover:bg-black/70 text-white rounded-full"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsLiked(!isLiked);
                    }}
                  >
                    <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="w-8 h-8 p-0 bg-black/50 backdrop-blur-sm border-white/20 hover:bg-black/70 text-white rounded-full"
                  >
                    <Share2 className="w-4 h-4" />
                  </Button>
                </div>
              )}
              
              {/* Play Button Overlay */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
                <div className="
                  w-16 h-16 bg-gradient-to-r from-primary via-primary/90 to-primary/80 
                  rounded-full flex items-center justify-center shadow-2xl 
                  backdrop-blur-sm border border-white/30 
                  transform scale-75 group-hover:scale-100 transition-transform duration-300
                  hover:shadow-glow
                ">
                  <Play className="w-7 h-7 text-white ml-1" />
                </div>
              </div>
              
              {/* Bottom Info Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/95 via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500">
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
            <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
              {/* Title */}
              <h3 className={`
                font-bold leading-tight line-clamp-2 
                group-hover:text-primary transition-colors duration-300 
                text-gray-900 dark:text-gray-100
                ${isCompact ? 'text-sm' : 'text-base'}
              `}>
                {title}
              </h3>
              
              {/* Genre and Rating Row */}
              <div className="flex items-center justify-between">
                {genre && (
                  <p className={`
                    text-gray-600 dark:text-gray-400 line-clamp-1 flex-1
                    ${isCompact ? 'text-xs' : 'text-sm'}
                  `}>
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
              {!isCompact && description && (
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                  {description}
                </p>
              )}
              
              {/* Action Button */}
              <Button 
                size="sm" 
                className="
                  w-full mt-3 bg-gradient-to-r from-primary via-primary/90 to-primary/80 
                  hover:from-primary/90 hover:via-primary hover:to-primary/90 
                  text-white font-medium shadow-lg hover:shadow-xl 
                  transition-all duration-300 transform translate-y-1 group-hover:translate-y-0 
                  rounded-xl hover:shadow-glow
                "
              >
                <Calendar className="w-4 h-4 mr-2" />
                Book Now
              </Button>
            </div>
          </CardContent>
          
          {/* Animated Border Glow */}
          <div className="
            absolute inset-0 rounded-3xl 
            bg-gradient-to-r from-primary/30 via-transparent to-primary/30 
            opacity-0 group-hover:opacity-100 transition-opacity duration-700 
            pointer-events-none
          " />
        </Card>
      </Link>
    </div>
  );
} 