export interface TradeItem {
    id: string;
    title: string;
    link: string;
    time: Date;
    platform: 'PTT' | 'Bahamut' | 'D2JSP' | 'Traderie';
}

export interface Scraper {
    search(keyword: string): Promise<TradeItem[]>;
}
