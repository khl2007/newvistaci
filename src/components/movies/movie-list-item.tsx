
import type { Movie } from "@/lib/db/schema";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { Badge } from "../ui/badge";
import Link from "next/link";
import type { Locale } from "@/i18n.config";
import { Button } from "../ui/button";
import { getDictionaryText } from '@/lib/dictionary-utils';
import { Star, Clock, Calendar, Play } from 'lucide-react';

interface MovieListItemProps {
  movie: Movie;
  lang: Locale;
}

export function MovieListItem({ movie, lang }: MovieListItemProps) {
  const title = movie.title?.[lang] || movie.title?.['en'] || 'Untitled Movie';
  const description = movie.description?.[lang] || movie.description?.['en'] || 'No description available.';
  const rating = getDictionaryText(movie.rating, '');
  const genre = getDictionaryText(movie.genre, '');
  const duration = getDictionaryText(movie.duration, '');

  return (
    <Link href={`/${lang}/movies/${movie.id}`} className="block group">
      <Card className="relative overflow-hidden bg-gradient-to-r from-white/80 via-white/60 to-white/40 dark:from-gray-900/80 dark:via-gray-800/60 dark:to-gray-900/40 backdrop-blur-xl border border-white/20 dark:border-gray-700/30 shadow-lg hover:shadow-2xl hover:shadow-primary/20 transition-all duration-700 group-hover:scale-[1.01] group-hover:border-primary/40 rounded-2xl">
        {/* Background Glow Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        
        <CardContent className="p-0 flex relative z-10">
          {/* Movie Poster */}
          <div className="w-1/4 md:w-1/6 relative aspect-[2/3] overflow-hidden rounded-l-2xl">
            <Image
              src={movie.posterUrl!}
              alt={`Poster for ${title}`}
              fill
              className="object-cover transition-all duration-700 group-hover:scale-110"
              sizes="(max-width: 768px) 25vw, 15vw"
              data-ai-hint={movie.dataAiHint!}
            />
            
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" />
            
            {/* Play Button Overlay */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
              <div className="w-12 h-12 bg-gradient-to-r from-primary via-primary/90 to-primary/80 rounded-full flex items-center justify-center shadow-2xl backdrop-blur-sm border border-white/20 transform scale-75 group-hover:scale-100 transition-transform duration-300">
                <Play className="w-6 h-6 text-white ml-1" />
              </div>
            </div>
          </div>
          
          {/* Content Section */}
          <div className="flex-1 p-4 md:p-6 flex flex-col justify-between">
            <div className="space-y-3">
              {/* Header with Rating and Duration */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                  {rating && (
                    <Badge className="px-2 py-1 text-xs font-medium bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800 rounded-full">
                      <Star className="w-3 h-3 fill-current mr-1" />
                      {rating}/10
                    </Badge>
                  )}
                  {duration && (
                    <Badge className="px-2 py-1 text-xs font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 rounded-full">
                      <Clock className="w-3 h-3 mr-1" />
                      {duration}m
                    </Badge>
                  )}
                </div>
              </div>
              
              {/* Title */}
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 group-hover:text-primary transition-colors duration-300 leading-tight">
                {title}
              </h3>
              
              {/* Genre */}
              {genre && (
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  {genre}
                </p>
              )}
              
              {/* Description */}
              <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 md:line-clamp-3 leading-relaxed">
                {description}
              </p>
            </div>
            
            {/* Action Button */}
            <div className="flex justify-end mt-4">
              <Button className="bg-gradient-to-r from-primary via-primary/90 to-primary/80 hover:from-primary/90 hover:via-primary hover:to-primary/90 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl">
                <Calendar className="w-4 h-4 mr-2" />
                Book Now
              </Button>
            </div>
          </div>
        </CardContent>
        
        {/* Subtle Border Glow */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/20 via-transparent to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
      </Card>
    </Link>
  );
}
