import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import * as cheerio from 'cheerio';
import { TradeItem, Scraper } from '../types';

puppeteer.use(StealthPlugin());

const TRADERIE_BASE_URL = 'https://traderie.com';

export class TraderieScraper implements Scraper {
    async search(keyword: string): Promise<TradeItem[]> {
        const items: TradeItem[] = [];
        if (!keyword) return items; // Traderie search requires a keyword to be practical

        let browser;
        try {
            browser = await puppeteer.launch({
                headless: true, // or "new" in newer puppeteer versions
                args: ['--no-sandbox', '--disable-setuid-sandbox'],
            });

            const page = await browser.newPage();

            // Navigate to Traderie search results
            const searchUrl = `${TRADERIE_BASE_URL}/diablo2resurrected/products?search=${encodeURIComponent(keyword)}`;

            await page.goto(searchUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });

            // Wait a bit for potential JS rendered content or Cloudflare
            await new Promise(r => setTimeout(r, 2000));

            const content = await page.content();
            const $ = cheerio.load(content);

            // Traderie DOM is highly dynamic. We attempt to find product or listing links.
            const links = $('a').toArray();
            const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

            for (const el of links) {
                const href = $(el).attr('href');
                if (href && (href.includes('/listing/') || href.includes('/product/'))) {
                    // Extract the title, sometimes it's nested in spans or divs inside the a tag
                    const title = $(el).text().trim().replace(/\s+/g, ' ') || keyword;

                    // Skip empty or generic titles
                    if (title.length < 2) continue;

                    // Generate an id
                    const idMatch = href.split('/').pop()?.split('?')[0];
                    const id = idMatch || Date.now().toString();

                    let postDate = new Date(); // Traderie listings are usually very fresh

                    items.push({
                        id: `traderie-${id}`,
                        title: title,
                        link: href.startsWith('http') ? href : `${TRADERIE_BASE_URL}${href}`,
                        time: postDate,
                        platform: 'Traderie'
                    });
                }
            }

            // Deduplicate by ID
            const uniqueItemsMap = new Map();
            for (const item of items) {
                if (!uniqueItemsMap.has(item.id)) {
                    uniqueItemsMap.set(item.id, item);
                }
            }

            return Array.from(uniqueItemsMap.values()).slice(0, 30); // limit to recent 30 to avoid huge payloads

        } catch (error) {
            console.error('Traderie Scraper failed:', error);
            return items;
        } finally {
            if (browser) {
                await browser.close();
            }
        }
    }
}
