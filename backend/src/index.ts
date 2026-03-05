if (typeof global.File === 'undefined') {
    (global as any).File = class File { };
}

import express from 'express';
import cors from 'cors';

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

import { PttScraper, BahamutScraper, D2jspScraper, TraderieScraper } from './scrapers';

app.get('/api/search', async (req, res) => {
    const keyword = (req.query.keyword as string) || '';
    try {
        const pttScraper = new PttScraper();
        const bahaScraper = new BahamutScraper();
        const d2jspScraper = new D2jspScraper();
        const traderieScraper = new TraderieScraper();

        const [pttResults, bahaResults, d2jspResults, traderieResults] = await Promise.all([
            pttScraper.search(keyword),
            bahaScraper.search(keyword),
            d2jspScraper.search(keyword),
            traderieScraper.search(keyword)
        ]);

        // Combine results once more scrapers are added
        const allResults = [...pttResults, ...bahaResults, ...d2jspResults, ...traderieResults];

        // Sort by time descending (newest first)
        allResults.sort((a, b) => b.time.getTime() - a.time.getTime());

        res.json({ success: true, results: allResults, message: `Searching for ${keyword}` });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to fetch data' });
    }
});

app.listen(port, () => {
    console.log(`[Backend] Server listening on port ${port}`);
});
