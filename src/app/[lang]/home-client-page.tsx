
'use client';

import { Header } from "@/components/layout/header";
import { MovieList } from "@/components/movies/movie-list";
import { HeroSlider } from "@/components/layout/hero-slider";
import { Footer } from "@/components/layout/footer";
import { WelcomeGate } from "@/components/welcome-gate";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import type { Locale } from "@/i18n.config";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LayoutGrid, List, Search, Mic, Star, Clock, Calendar, Film } from "lucide-react";
import { useState } from 'react';
import { getDictionaryText, getNestedDictionaryText } from "@/lib/dictionary-utils";

type ViewType = 'grid' | 'list';

interface HomeClientPageProps {
  lang: Locale;
  dictionary: any;
  headerData: any;
  footerData: any;
}

export function HomeClientPage({ lang, dictionary, headerData, footerData }: HomeClientPageProps) {
  const [view, setView] = useState<ViewType>('grid');
  const [searchQuery, setSearchQuery] = useState('');

  if (!lang || !dictionary) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        {/* You can put a full-page loader here */}
      </div>
    );
  }

  return (
    <>
      <WelcomeGate lang={lang} dictionary={dictionary} />
      <Header lang={lang} dictionary={dictionary.header} headerData={headerData} />
      
      {/* Enhanced Hero Section */}
      <section className="relative bg-gradient-to-br from-background via-background/95 to-card/50">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-secondary/5" />
        <div className="relative container mx-auto px-4 py-8">
          <HeroSlider lang={lang} />
        </div>
      </section>

      {/* Enhanced Search Section */}
      <section className="bg-gradient-to-r from-card/50 via-background to-card/50 border-y border-border/30">
        <div className="container mx-auto px-4 py-6">
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                type="text"
                placeholder={getDictionaryText(dictionary.search?.placeholder, "Search movies, actors, or genres...")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-12 h-12 bg-background/80 backdrop-blur-sm border-border/50 focus:border-primary/50 transition-all duration-300"
              />
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 hover:bg-primary/10"
              >
                <Mic className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Movies Section */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <section aria-labelledby="movies-heading" className="space-y-8">
          {/* Section Header */}
          <div className="text-center space-y-4">
            <h1 id="movies-heading" className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent">
              {getDictionaryText(dictionary.main?.welcome, "Welcome to Grand Cinemas")}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {getDictionaryText(dictionary.main?.subtitle, "Discover the latest blockbusters and timeless classics")}
            </p>
          </div>

          {/* Enhanced Tabs */}
          <Tabs defaultValue="now-showing" className="w-full">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8 gap-6">
              <div className="flex-1 flex flex-col items-center md:items-start">
                <TabsList className="bg-card/50 backdrop-blur-sm border border-border/50 p-1 h-12">
                  <TabsTrigger 
                    value="now-showing" 
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-primary/80 data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all duration-300"
                  >
                    <Film className="w-4 h-4 mr-2" />
                    {getDictionaryText(dictionary.main?.nowShowing, "Now Showing")}
                  </TabsTrigger>
                  <TabsTrigger 
                    value="coming-soon"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-primary/80 data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all duration-300"
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    {getDictionaryText(dictionary.main?.comingSoon, "Coming Soon")}
                  </TabsTrigger>
                </TabsList>
              </div>
              
              {/* View Toggle */}
              <div className="flex items-center gap-2 bg-card/50 backdrop-blur-sm border border-border/50 rounded-lg p-1">
                <Button 
                  variant={view === 'grid' ? 'default' : 'ghost'} 
                  size="sm" 
                  onClick={() => setView('grid')}
                  className={view === 'grid' ? 'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg' : ''}
                >
                  <LayoutGrid className="w-4 h-4" />
                </Button>
                <Button 
                  variant={view === 'list' ? 'default' : 'ghost'} 
                  size="sm" 
                  onClick={() => setView('list')}
                  className={view === 'list' ? 'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg' : ''}
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Tab Content */}
            <TabsContent value="now-showing" className="space-y-6">
              <div className="bg-gradient-to-r from-card/30 via-background to-card/30 rounded-2xl p-6 border border-border/30">
                <MovieList lang={lang} status="active" view={view} searchQuery={searchQuery} />
              </div>
            </TabsContent>
            
            <TabsContent value="coming-soon" className="space-y-6">
              <div className="bg-gradient-to-r from-card/30 via-background to-card/30 rounded-2xl p-6 border border-border/30">
                <MovieList lang={lang} status="coming_soon" view={view} searchQuery={searchQuery} />
              </div>
            </TabsContent>
          </Tabs>
        </section>

        {/* Enhanced Features Section */}
        <section className="mt-16 space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold text-foreground">
              {getDictionaryText(dictionary.features?.title, "Why Choose Us")}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {getDictionaryText(dictionary.features?.subtitle, "Experience the best in cinema entertainment")}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Star,
                title: getDictionaryText(dictionary.features?.quality?.title, "Premium Quality"),
                description: getDictionaryText(dictionary.features?.quality?.description, "Crystal clear picture and immersive sound")
              },
              {
                icon: Clock,
                title: getDictionaryText(dictionary.features?.convenience?.title, "Easy Booking"),
                description: getDictionaryText(dictionary.features?.convenience?.description, "Book your tickets in seconds")
              },
              {
                icon: Calendar,
                title: getDictionaryText(dictionary.features?.variety?.title, "Latest Movies"),
                description: getDictionaryText(dictionary.features?.variety?.description, "Always the newest releases")
              }
            ].map((feature, index) => (
              <div 
                key={index}
                className="bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm border border-border/30 rounded-xl p-6 text-center hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 group"
              >
                <div className="w-12 h-12 bg-gradient-to-r from-primary to-primary/80 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      
      <Footer dictionary={dictionary.footer} lang={lang} footerData={footerData} />
      <MobileBottomNav lang={lang} dictionary={dictionary} />
    </>
  );
}
