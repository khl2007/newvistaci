'use client';

import { useState } from 'react';
import { MovieItem } from '@/components/movies/movie-item';
import { MovieListItem } from '@/components/movies/movie-list-item';
import { MovieCardModern } from '@/components/movies/movie-card-modern';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutGrid, List, Sparkles, Star, Clock } from 'lucide-react';
import type { Locale } from '@/i18n.config';

// Mock movie data for demo
const mockMovies = [
  {
    id: '1',
    title: { en: 'The Dark Knight', ar: 'الفارس المظلم' },
    description: { en: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.', ar: 'عندما يلحق الجوكر الفوضى والدمار بشعب جوثام، يجب على باتمان أن يقبل أحد أعظم الاختبارات النفسية والجسدية لقدرته على محاربة الظلم.' },
    posterUrl: '/uploads/01JVFFX22QWH5X8H0A9SEAQN3S.png',
    rating: { en: '9.0', ar: '9.0' },
    genre: { en: 'Action, Crime, Drama', ar: 'أكشن، جريمة، دراما' },
    duration: { en: '152', ar: '152' },
    status: 'now_showing' as const,
    dataAiHint: 'A dark superhero film featuring Batman and the Joker'
  },
  {
    id: '2',
    title: { en: 'Inception', ar: 'البداية' },
    description: { en: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.', ar: 'لص يسرق الأسرار التجارية من خلال استخدام تقنية مشاركة الأحلام يُعطى مهمة عكسية لزرع فكرة في عقل الرئيس التنفيذي.' },
    posterUrl: '/uploads/01JVJK2QFKXGRV0QCSJAJ5BWW5.jpg',
    rating: { en: '8.8', ar: '8.8' },
    genre: { en: 'Action, Adventure, Sci-Fi', ar: 'أكشن، مغامرة، خيال علمي' },
    duration: { en: '148', ar: '148' },
    status: 'now_showing' as const,
    dataAiHint: 'A mind-bending sci-fi thriller about dreams within dreams'
  },
  {
    id: '3',
    title: { en: 'Interstellar', ar: 'بين النجوم' },
    description: { en: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.', ar: 'فريق من المستكشفين يسافر عبر ثقب دودي في الفضاء في محاولة لضمان بقاء البشرية.' },
    posterUrl: '/uploads/01JVSJNQN3TFN801E21189FDT5.jpg',
    rating: { en: '8.6', ar: '8.6' },
    genre: { en: 'Adventure, Drama, Sci-Fi', ar: 'مغامرة، دراما، خيال علمي' },
    duration: { en: '169', ar: '169' },
    status: 'now_showing' as const,
    dataAiHint: 'An epic space adventure about saving humanity'
  }
];

interface MovieCardsDemoPageProps {
  params: { lang: Locale };
}

export default function MovieCardsDemoPage({ params: { lang } }: MovieCardsDemoPageProps) {
  const [view, setView] = useState<'grid' | 'list'>('grid');

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-card/50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12 space-y-4">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-8 h-8 text-primary" />
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent">
              Modern Movie Cards
            </h1>
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Explore our collection of modern, responsive movie card designs with glassmorphism effects and smooth animations
          </p>
        </div>

        {/* Design Tabs */}
        <Tabs defaultValue="modern" className="w-full mb-8">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8 gap-6">
            <div className="flex-1 flex flex-col items-center md:items-start">
              <TabsList className="bg-card/50 backdrop-blur-sm border border-border/50 p-1 h-12">
                <TabsTrigger 
                  value="modern" 
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-primary/80 data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all duration-300"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Modern Cards
                </TabsTrigger>
                <TabsTrigger 
                  value="classic" 
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-primary/80 data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all duration-300"
                >
                  <LayoutGrid className="w-4 h-4 mr-2" />
                  Classic Cards
                </TabsTrigger>
              </TabsList>
            </div>

            {/* View Toggle */}
            <div className="flex items-center gap-2">
              <Button
                variant={view === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setView('grid')}
                className="flex items-center gap-2"
              >
                <LayoutGrid className="w-4 h-4" />
                Grid
              </Button>
              <Button
                variant={view === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setView('list')}
                className="flex items-center gap-2"
              >
                <List className="w-4 h-4" />
                List
              </Button>
            </div>
          </div>

          {/* Modern Cards Tab */}
          <TabsContent value="modern" className="space-y-8">
            {/* Featured Section */}
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold mb-2">Featured Movies</h2>
                <p className="text-muted-foreground">Premium cards with enhanced visual effects</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {mockMovies.map((movie) => (
                  <MovieCardModern
                    key={movie.id}
                    movie={movie}
                    lang={lang}
                    variant="featured"
                    showActions={true}
                  />
                ))}
              </div>
            </div>

            {/* Default Cards */}
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold mb-2">Standard Cards</h2>
                <p className="text-muted-foreground">Clean and modern design for everyday use</p>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                {mockMovies.map((movie) => (
                  <MovieCardModern
                    key={movie.id}
                    movie={movie}
                    lang={lang}
                    variant="default"
                  />
                ))}
              </div>
            </div>

            {/* Compact Cards */}
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold mb-2">Compact Cards</h2>
                <p className="text-muted-foreground">Space-efficient design for dense layouts</p>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-4">
                {mockMovies.map((movie) => (
                  <MovieCardModern
                    key={movie.id}
                    movie={movie}
                    lang={lang}
                    variant="compact"
                  />
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Classic Cards Tab */}
          <TabsContent value="classic" className="space-y-8">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">Classic Design</h2>
              <p className="text-muted-foreground">Traditional card layout with modern improvements</p>
            </div>
            
            <div className={view === 'grid' 
              ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6"
              : "flex flex-col gap-4"
            }>
              {mockMovies.map((movie) => (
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
          </TabsContent>
        </Tabs>

        {/* Features Section */}
        <div className="mt-16 p-8 bg-gradient-to-r from-card/50 via-background to-card/50 rounded-2xl border border-border/30">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">Design Features</h2>
            <p className="text-muted-foreground">What makes our movie cards special</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold">Glassmorphism</h3>
              <p className="text-sm text-muted-foreground">Modern glass-like effects with backdrop blur</p>
            </div>
            
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Star className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold">Smooth Animations</h3>
              <p className="text-sm text-muted-foreground">Fluid hover effects and transitions</p>
            </div>
            
            <div className="text-center space-y-3">
              <div className="w-12 h-12 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold">Responsive Design</h3>
              <p className="text-sm text-muted-foreground">Perfect on all devices and screen sizes</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 