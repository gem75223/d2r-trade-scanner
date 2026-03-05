import axios from 'axios';
import * as cheerio from 'cheerio';
import { TradeItem, Scraper } from '../types';

const BAHA_BASE_URL = 'https://forum.gamer.com.tw';
const BAHA_DIABLO_URL = `${BAHA_BASE_URL}/B.php?bsn=742`;

export class BahamutScraper implements Scraper {
    async search(keyword: string): Promise<TradeItem[]> {
        const items: TradeItem[] = [];
        try {
            let currentPage = 1;
            const maxPages = 5;
            const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
            const currentYear = new Date().getFullYear();

            while (currentPage <= maxPages) {
                const url = `${BAHA_DIABLO_URL}&page=${currentPage}`;
                const response = await axios.get(url, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'
                    },
                    timeout: 5000,
                });

                const $ = cheerio.load(response.data);
                const rows = $('.b-list__row');

                const rowElements = rows.toArray();

                for (const el of rowElements) {
                    const titleEl = $(el).find('.b-list__main__title');
                    if (!titleEl.length) continue;

                    const title = titleEl.text().trim();
                    const href = titleEl.attr('href') || '';
                    if (!href) continue;

                    const link = href.startsWith('http') ? href : `${BAHA_BASE_URL}/${href}`;

                    if (keyword && !title.toLowerCase().includes(keyword.toLowerCase())) {
                        continue;
                    }

                    const timeText = $(el).find('.b-list__time__edittime').text().trim() || $(el).find('.b-list__time__edittime a').text().trim();
                    if (!timeText) continue;

                    let postDate = new Date();
                    if (timeText.includes(':') && !timeText.includes('-') && !timeText.includes('昨日')) {
                        // Format HH:mm (today)
                        const match = timeText.match(/(\d+):(\d+)/);
                        if (match) {
                            postDate.setHours(Number(match[1]), Number(match[2]), 0, 0);
                        }
                    } else if (timeText.includes('昨日')) {
                        // Format 昨日 HH:mm
                        const match = timeText.match(/(\d+):(\d+)/);
                        if (match) {
                            postDate.setDate(postDate.getDate() - 1);
                            postDate.setHours(Number(match[1]), Number(match[2]), 0, 0);
                        }
                    } else if (timeText.includes('-')) {
                        // Format MM-DD HH:mm
                        const match = timeText.match(/(\d+)-(\d+)\s+(\d+):(\d+)/);
                        if (match) {
                            const [_, month, day, hours, minutes] = match.map(Number);
                            postDate = new Date(currentYear, month - 1, day, hours, minutes, 0, 0);
                            if (postDate > new Date()) {
                                postDate = new Date(currentYear - 1, month - 1, day, hours, minutes, 0, 0);
                            }
                        }
                    }

                    const idMatch = href.match(/snA=(\d+)/);
                    const id = idMatch ? idMatch[1] : Date.now().toString();

                    items.push({
                        id: `baha-${id}`,
                        title,
                        link,
                        time: postDate,
                        platform: 'Bahamut',
                    });
                }
                currentPage++;
            }

            return items.filter(item => item.time >= oneDayAgo);
        } catch (error) {
            console.error('Bahamut Scraper failed:', error);
            return items;
        }
    }
}
