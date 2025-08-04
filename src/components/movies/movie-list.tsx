
'use client';

import { useState, useEffect, useTransition } from 'react';
import { MovieItem } from './movie-item';
import { MovieListItem } from './movie-list-item';
import { getMoviesByCinema } from './actions';
import { useLocation } from '@/hooks/use-location-store';
import { Loader2, Search, Film, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Movie } from '@/lib/db/schema';
import type { Locale } from '@/i18n.config';

interface MovieListProps {
  lang: Locale;
  status: Movie['status'];
  view: 'grid' | 'list';
  searchQuery?: string;
}

export function MovieList({ lang, status, view, searchQuery = '' }: MovieListProps) {
  const { cinemaId } = useLocation();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [filteredMovies, setFilteredMovies] = useState<Movie[]>([]);
  const [isLoading, startTransition] = useTransition();

  useEffect(() => {
    if (cinemaId) {
        startTransition(async () => {
            const fetchedMovies = await getMoviesByCinema(cinemaId, status);
            setMovies(fetchedMovies);
        });
    } else {
      setMovies([]); // Clear movies if no cinema is selected
    }
  }, [cinemaId, status]);

  // Filter movies based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredMovies(movies);
      return;
    }

    const filtered = movies.filter(movie => {
      const title = movie.title?.[lang] || movie.title?.['en'] || '';
      const description = movie.description?.[lang] || movie.description?.['en'] || '';
      const genre = movie.genre || '';
      const director = movie.director || '';
      
      const searchLower = searchQuery.toLowerCase();
      return (
        title.toLowerCase().includes(searchLower) ||
        description.toLowerCase().includes(searchLower) ||
        genre.toLowerCase().includes(searchLower) ||
        director.toLowerCase().includes(searchLower)
      );
    });
    
    setFilteredMovies(filtered);
  }, [movies, searchQuery, lang]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <div className="relative">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full blur-xl" />
        </div>
        <p className="text-muted-foreground">Loading movies...</p>
      </div>
    );
  }

  if (!cinemaId) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <div className="w-16 h-16 bg-gradient-to-r from-primary/10 to-primary/20 rounded-full flex items-center justify-center">
          <Film className="w-8 h-8 text-primary" />
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold">Select a Cinema</h3>
          <p className="text-muted-foreground">Please select a cinema to view available movies.</p>
        </div>
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <div className="w-16 h-16 bg-gradient-to-r from-muted/20 to-muted/10 rounded-full flex items-center justify-center">
          <Film className="w-8 h-8 text-muted-foreground" />
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold">No Movies Available</h3>
          <p className="text-muted-foreground">No movies available for this selection.</p>
        </div>
      </div>
    );
  }

  if (searchQuery && filteredMovies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <div className="w-16 h-16 bg-gradient-to-r from-muted/20 to-muted/10 rounded-full flex items-center justify-center">
          <Search className="w-8 h-8 text-muted-foreground" />
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold">No Results Found</h3>
          <p className="text-muted-foreground">
            No movies match your search for "{searchQuery}".
          </p>
        </div>
      </div>
    );
  }

  const displayMovies = searchQuery ? filteredMovies : movies;
  
  return (
    <div className="space-y-6">
      {/* Search Results Header */}
      {searchQuery && (
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-primary" />
            <span className="text-sm text-muted-foreground">
              Found {filteredMovies.length} movie{filteredMovies.length !== 1 ? 's' : ''} for "{searchQuery}"
            </span>
          </div>
          {filteredMovies.length > 0 && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="w-3 h-3" />
              <span>Best matches first</span>
            </div>
          )}
        </div>
      )}

      {/* Movies Grid/List */}
      <div className={cn(
        view === 'grid' 
          ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6"
          : "flex flex-col gap-4"
      )}>
        {displayMovies.map((movie) => (
          view === 'grid' ? (
            <MovieItem
              key={movie.id}
              movie={movie}
              lang={lang}
            />
          ) : (
            <MovieListItem 
              key={movie.id}
              movie={movie}
              lang={lang}
            />
          )
        ))}
      </div>

      {/* Results Summary */}
      {displayMovies.length > 0 && (
        <div className="text-center py-4 border-t border-border/30">
          <p className="text-sm text-muted-foreground">
            Showing {displayMovies.length} of {movies.length} movie{movies.length !== 1 ? 's' : ''}
            {searchQuery && ` matching "${searchQuery}"`}
          </p>
        </div>
      )}
    </div>
  );
}
