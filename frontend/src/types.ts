export interface TradeResult {
    id: string;
    title: string;
    link: string;
    time: string; // ISO string for easy parsing
    platform: 'PTT' | 'Bahamut' | 'D2JSP' | 'Traderie';
}
