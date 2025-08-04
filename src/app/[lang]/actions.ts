
'use server';

import { db } from '@/lib/db';
import { pageTable, type Page } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import type { Locale } from '@/i18n.config';
import { getCachedSettings } from '@/lib/settings';

export async function getHeaderData(lang: Locale) {
    try {
        const settings = await getCachedSettings();
        
        const siteNameSetting = settings['site_name'];
        let siteName = 'Cinemas'; // Default site name
        if (siteNameSetting) {
            try {
                const siteNameJson = JSON.parse(siteNameSetting);
                siteName = siteNameJson[lang] || siteNameJson['en'] || 'Cinemas';
            } catch {
                siteName = siteNameSetting;
            }
        }

        const logoUrl = settings['logo_url'] || '';

        let pages: Page[] = [];
        try {
            pages = await db.query.pageTable.findMany({
                where: and(
                    eq(pageTable.isPublished, true),
                    eq(pageTable.linkPlacement, 'header'),
                    eq(pageTable.language, lang)
                )
            });
        } catch (error) {
            console.warn("Could not fetch pages for header, likely due to pending migration. Error:", error);
        }

        const navLinks = pages.map(page => ({
            title: page.title,
            href: `/${page.slug}`
        }));

        return { siteName, logoUrl, navLinks };

    } catch (error) {
        console.error("Failed to fetch header settings data:", error);
        return {
            siteName: 'Grand Cinemas',
            logoUrl: '',
            navLinks: []
        };
    }
}


export async function getFooterData(lang: Locale) {
    try {
        const settings = await getCachedSettings();

        const siteNameSetting = settings['site_name'];
        let siteName = 'Cinemas'; // Default site name
        if (siteNameSetting) {
            try {
                const siteNameJson = JSON.parse(siteNameSetting);
                siteName = siteNameJson[lang] || siteNameJson['en'] || 'Cinemas';
            } catch {
                siteName = siteNameSetting;
            }
        }

        const logoUrl = settings['logo_url'] || '';

        let pages: Page[] = [];
        try {
            pages = await db.query.pageTable.findMany({
                 where: and(
                    eq(pageTable.isPublished, true),
                    eq(pageTable.linkPlacement, 'footer'),
                    eq(pageTable.language, lang)
                )
            });
        } catch (error) {
            console.warn("Could not fetch pages for footer, likely due to pending migration. Error:", error);
        }

        const footerLinks = pages.map(page => ({
            title: page.title,
            href: `/${lang}/${page.slug}`
        }));
        
        const socialLinks = {
            twitter: settings['social_twitter_url'] || null,
            instagram: settings['social_instagram_url'] || null,
            facebook: settings['social_facebook_url'] || null,
        };
        
        const siteSloganSetting = settings['site_slogan'];
        let siteSlogan = 'Always entertaining'; // Default
        if(siteSloganSetting) {
            try {
                const sloganJson = JSON.parse(siteSloganSetting);
                siteSlogan = sloganJson[lang] || sloganJson['en'] || 'Always entertaining';
            } catch {
                siteSlogan = siteSloganSetting;
            }
        }


        return { siteName, logoUrl, footerLinks, socialLinks, siteSlogan };

    } catch (error) {
        console.error("Failed to fetch footer data:", error);
        return { siteName: 'Grand Cinemas', logoUrl: '', footerLinks: [], socialLinks: { twitter: null, instagram: null, facebook: null }, siteSlogan: 'Always entertaining' };
    }
}
