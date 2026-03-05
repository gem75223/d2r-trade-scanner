import axios from 'axios';
import * as cheerio from 'cheerio';
import { TradeItem, Scraper } from '../types';

const D2JSP_BASE_URL = 'https://forums.d2jsp.org';
// forum 73 is typically the base D2R subforum, though trades often happen in 375 (D2R PC). 
// Let's use 375 as the default for PC trades.
const D2JSP_D2R_URL = `${D2JSP_BASE_URL}/forum.php?f=375`;

export class D2jspScraper implements Scraper {
    async search(keyword: string): Promise<TradeItem[]> {
        const items: TradeItem[] = [];
        try {
            let offset = 0;
            const maxPages = 3;
            const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
            let pageCount = 0;

            while (pageCount < maxPages) {
                const url = `${D2JSP_D2R_URL}&o=${offset}`;
                const response = await axios.get(url, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
                    },
                    timeout: 5000,
                });

                const $ = cheerio.load(response.data);

                // D2JSP topics are usually in 'dl' with class 'm' or 'ft'
                const rows = $('dl');

                let shouldStop = false;

                const rowElements = rows.toArray();
                for (const el of rowElements) {
                    const titleEl = $(el).find('dt a').first();
                    if (!titleEl.length) continue;

                    const title = titleEl.text().trim();
                    const href = titleEl.attr('href') || '';
                    if (!href.includes('topic.php')) continue;

                    // Attempt to extract time from dd or right side column
                    const rawTextContent = $(el).text();
                    let postDate = new Date(); // fallback to now

                    if (rawTextContent.match(/(\d+)\s+min/i)) {
                        const mins = Number(rawTextContent.match(/(\d+)\s+min/i)![1]);
                        postDate = new Date(Date.now() - mins * 60000);
                    } else if (rawTextContent.match(/(\d+)\s+hr/i) || rawTextContent.match(/(\d+)\s+hour/i)) {
                        const matches = rawTextContent.match(/(\d+)\s+hr/i) || rawTextContent.match(/(\d+)\s+hour/i);
                        const hours = Number(matches![1]);
                        postDate = new Date(Date.now() - hours * 3600000);
                    } else if (rawTextContent.match(/(\d+)\s+day/i)) {
                        const days = Number(rawTextContent.match(/(\d+)\s+day/i)![1]);
                        postDate = new Date(Date.now() - days * 24 * 3600000);
                    } else {
                        // Often dates are like "Oct 24 2023"
                        // Parse if possible, otherwise rely on maxPages
                        shouldStop = true; // if we can't parse or it's old, maybe we just stop or continue
                    }

                    if (postDate < oneDayAgo) {
                        shouldStop = true;
                    }

                    if (keyword && !title.toLowerCase().includes(keyword.toLowerCase())) {
                        continue;
                    }

                    const idMatch = href.match(/t=(\d+)/);
                    const id = idMatch ? idMatch[1] : Date.now().toString();

                    items.push({
                        id: `d2jsp-${id}`,
                        title,
                        link: href.startsWith('http') ? href : `${D2JSP_BASE_URL}/${href}`,
                        time: postDate,
                        platform: 'D2JSP',
                    });
                }

                // if (shouldStop) break; // Sticky posts might trick our shouldStop logic, so let's just parse all pages

                offset += 50;
                pageCount++;
            }

            return items.filter(item => item.time >= oneDayAgo);
        } catch (error) {
            console.error('D2JSP Scraper failed:', error);
            return items;
        }
    }
}
