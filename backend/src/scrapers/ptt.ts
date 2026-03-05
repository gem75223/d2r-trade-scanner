import axios from 'axios';
import * as cheerio from 'cheerio';
import { TradeItem, Scraper } from '../types';

const PTT_BASE_URL = 'https://www.ptt.cc';
const PTT_DIABLO_URL = `${PTT_BASE_URL}/bbs/DIABLO/index.html`;

export class PttScraper implements Scraper {
    async search(keyword: string): Promise<TradeItem[]> {
        const items: TradeItem[] = [];
        try {
            let currentUrl = PTT_DIABLO_URL;
            const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
            let pageCount = 0;
            const maxPages = 5; // Search up to 5 pages deep

            while (currentUrl && pageCount < maxPages) {
                const response = await axios.get(currentUrl, {
                    headers: { Cookie: 'over18=1' },
                    timeout: 5000,
                });

                const $ = cheerio.load(response.data);
                const posts = $('.r-ent');

                const postElements = posts.toArray();
                for (const el of postElements) {
                    const titleEl = $(el).find('.title a');
                    if (!titleEl.length) continue; // Deleted post or missing link

                    const title = titleEl.text().trim();
                    const link = titleEl.attr('href') || '';

                    // Filter by keyword immediately
                    if (keyword && !title.toLowerCase().includes(keyword.toLowerCase())) {
                        continue;
                    }

                    const dateStr = $(el).find('.date').text().trim(); // e.g., "3/04" or " 3/04"
                    if (!dateStr) continue;

                    const [month, day] = dateStr.split('/').map(Number);
                    const currentYear = new Date().getFullYear();

                    // To cover the whole day without querying the exact post time, we assume the post could be at 23:59:59
                    let postDate = new Date(currentYear, month - 1, day, 23, 59, 59);

                    // Handle year rollover (e.g., today is Jan 1st, post is Dec 31st)
                    if (postDate > new Date()) {
                        postDate = new Date(currentYear - 1, month - 1, day, 23, 59, 59);
                    }

                    // Generate an ID from the URL
                    const id = link.split('/').pop()?.replace('.html', '') || Date.now().toString();

                    items.push({
                        id: `ptt-${id}`,
                        title,
                        link: `${PTT_BASE_URL}${link}`,
                        time: postDate,
                        platform: 'PTT',
                    });
                }

                // Find previous page link
                const prevGroup = $('.btn-group-paging a').eq(1); // "‹ 上頁" is typically the second link
                const prevPageLink = prevGroup.attr('href');
                if (prevPageLink) {
                    currentUrl = `${PTT_BASE_URL}${prevPageLink}`;
                } else {
                    currentUrl = '';
                }

                pageCount++;
            }

            // Filter by exactly 24h approximation
            return items.filter(item => item.time >= oneDayAgo);

        } catch (error) {
            console.error('PTT Scraper failed:', error);
            return items;
        }
    }
}
