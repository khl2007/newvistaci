
'use client';

import Link from 'next/link';
import Image from 'next/image';
import type { Locale } from '@/i18n.config';
import { Facebook, Twitter, Instagram, Youtube } from 'lucide-react';

// Custom icon components
function AppleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/>
      <path d="M10 2c1 .5 2 2 2 5"/>
    </svg>
  );
}

function PlayStoreIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M21.531 11.012l-11.999-6.57c-.46-.252-.988-.252-1.448 0L2.469 7.973c-.459.252-.75.72-.75 1.246v5.562c0 .526.291.994.75 1.246l5.615 3.531 5.469-3.235.001 2.458c0 .404.244.77.609.926l4.031 1.727c.182.078.379.117.574.117.229 0 .458-.059.663-.176.36-.201.587-.577.587-.99V12c0-.526-.29-.994-.749-1.246l-4.282-2.361 4.282-2.362c.459-.252.75-.72.75-1.246s-.291-.994-.75-1.246zM4.001 9.497l4.468-2.463 3.532 3.532-8 4.418v-5.487zm1.75 8.93l3.25-2.05L12 18.428l-6.25-3.693zM13 10.999l-3.25-1.805L13 5.498l3.25 1.805L13 11z"/>
    </svg>
  );
}

interface FooterData {
  siteName: string;
  logoUrl?: string;
  footerLinks: Array<{ title: string; href: string; }>;
  socialLinks: {
    facebook: string | null;
    twitter: string | null;
    instagram: string | null;
    youtube: string | null;
  };
  siteSlogan: string;
}

const getInitials = (siteName: string): string => {
  if (!siteName) return '';
  return siteName
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

export function Footer({ dictionary, lang, footerData }: { dictionary: any, lang: Locale, footerData: FooterData }) {
  if (!dictionary || !footerData) return null;
  const { siteName, logoUrl, footerLinks: dynamicFooterLinks, socialLinks, siteSlogan } = footerData;

  const siteInitials = getInitials(siteName);
  const firstInitial = siteInitials.length > 0 ? siteInitials[0] : '';
  const secondInitial = siteInitials.length > 1 ? siteInitials.substring(1) : '';

  const defaultFooterLinks = [
    { title: dictionary.links.home, href: `/${lang}` },
    { title: dictionary.links.experiences, href: '#' },
    { title: dictionary.links.offers, href: '#' },
  ];
  
  const allFooterLinks = [...defaultFooterLinks, ...dynamicFooterLinks];

  const appLinks = [
    { platform: 'Apple Store', href: '#', icon: AppleIcon },
    { platform: 'Google Play', href: '#', icon: PlayStoreIcon },
  ];

  const socialIcons = [
    { name: 'Facebook', icon: Facebook, href: socialLinks.facebook },
    { name: 'Twitter', icon: Twitter, href: socialLinks.twitter },
    { name: 'Instagram', icon: Instagram, href: socialLinks.instagram },
    { name: 'YouTube', icon: Youtube, href: socialLinks.youtube },
  ];

  return (
    <footer className="relative bg-gradient-to-b from-card via-card/95 to-card/90 border-t border-border/50 shadow-xl shadow-black/10">
      {/* Subtle gradient overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent pointer-events-none" />
      
      {/* Main footer content */}
      <div className="relative pt-12 pb-6">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center md:text-start">
            {/* Brand Section */}
            <div className="flex flex-col items-center md:items-start">
              <Link href={`/${lang}`} className="flex items-center gap-2 group mb-4">
                {logoUrl ? (
                  <div className="relative overflow-hidden rounded-lg shadow-lg group-hover:shadow-xl transition-all duration-300">
                    <Image 
                      src={logoUrl} 
                      alt={siteName || 'Site Logo'} 
                      width={40} 
                      height={40} 
                      className="h-10 w-auto object-cover group-hover:scale-105 transition-transform duration-300" 
                    />
                  </div>
                ) : (
                  <div className="relative">
                    <div className="bg-gradient-to-br from-primary to-primary/80 rounded-lg p-2 shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105">
                      <h1 className="text-2xl font-bold tracking-tighter text-primary-foreground">
                        <span className="text-white text-3xl">{firstInitial}</span>
                        <span className="text-white/90">{secondInitial}</span>
                      </h1>
                    </div>
                    {/* Subtle glow effect */}
                    <div className="absolute inset-0 bg-primary/20 rounded-lg blur-xl -z-10 group-hover:bg-primary/30 transition-colors duration-300" />
                  </div>
                )}
              </Link>
              
              <p className="text-sm text-muted-foreground mb-6 max-w-xs">{siteSlogan}</p>
              
              {/* App Download Section */}
              <div className="space-y-3">
                <p className="text-sm font-medium text-foreground">{dictionary.downloadApp}</p>
                <div className="flex gap-3">
                  {appLinks.map(link => (
                    <a 
                      key={`app-${link.platform}`}
                      href={link.href} 
                      className="flex items-center gap-2 bg-gradient-to-r from-gray-800 to-gray-700 hover:from-gray-700 hover:to-gray-600 p-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg group"
                    >
                      <link.icon className="w-5 h-5 text-white group-hover:scale-110 transition-transform duration-200" />
                      <span className="text-white text-sm font-medium hidden sm:block">{link.platform}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Movies Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground mb-4">{dictionary.movies}</h3>
              <ul className="space-y-3">
                <li>
                  <Link 
                    href={`/${lang}/movies`} 
                    className="text-muted-foreground hover:text-foreground transition-colors duration-200 hover:underline"
                  >
                    {dictionary.nowShowing}
                  </Link>
                </li>
                <li>
                  <Link 
                    href={`/${lang}/coming-soon`} 
                    className="text-muted-foreground hover:text-foreground transition-colors duration-200 hover:underline"
                  >
                    {dictionary.comingSoon}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Quick Links Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground mb-4">{dictionary.quickLinks}</h3>
              <ul className="space-y-3">
                {allFooterLinks.map((link, index) => (
                  <li key={`footer-link-${index}-${link.title}`}>
                    <Link 
                      href={link.href} 
                      className="text-muted-foreground hover:text-foreground transition-colors duration-200 hover:underline"
                    >
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Social Links Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground mb-4">{dictionary.followUs}</h3>
              <div className="flex gap-3 justify-center md:justify-start">
                {socialIcons.map(social => (
                  social.href && (
                    <a
                      key={`social-${social.name}`}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary/10 to-primary/20 hover:from-primary/20 hover:to-primary/30 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg group"
                    >
                      <social.icon className="w-5 h-5 text-primary group-hover:scale-110 transition-transform duration-200" />
                    </a>
                  )
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="mt-12 pt-8 border-t border-border/50">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-sm text-muted-foreground">
                Copyright © {new Date().getFullYear()} {siteName}. All rights reserved.
              </p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{dictionary.poweredBy}</span>
                <span className="text-primary font-medium">Grand Cinemas</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Subtle top shadow for depth */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border/50 to-transparent" />
    </footer>
  );
}
