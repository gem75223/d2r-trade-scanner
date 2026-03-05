import React from 'react';
import { TradeResult } from '../../types';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare, Globe, Cpu, Sword } from 'lucide-react';
import './ResultList.css';

interface ResultListProps {
    results: TradeResult[];
}

export const ResultList: React.FC<ResultListProps> = ({ results }) => {
    if (!results.length) {
        return (
            <div className="empty-state">
                <p>No runes or items found within the realm of Sanctuary.</p>
                <p className="subtext">Seek another query.</p>
            </div>
        );
    }

    const getPlatformIcon = (platform: string) => {
        switch (platform) {
            case 'PTT': return <MessageSquare size={18} />;
            case 'Bahamut': return <Sword size={18} />;
            case 'D2JSP': return <Globe size={18} />;
            case 'Traderie': return <Cpu size={18} />;
            default: return <MessageSquare size={18} />;
        }
    };

    const getPlatformColor = (platform: string) => {
        switch (platform) {
            case 'PTT': return '#9b59b6'; // Purple-ish
            case 'Bahamut': return '#1abc9c'; // Teal
            case 'D2JSP': return '#e67e22'; // Orange
            case 'Traderie': return '#3498db'; // Blue
            default: return '#fff';
        }
    };

    return (
        <div className="results-container">
            <div className="results-grid">
                {results.map((result) => (
                    <a
                        key={result.id}
                        href={result.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="result-card"
                    >
                        <div className="result-card-inner">
                            <div className="card-header">
                                <span className="platform-tag" style={{ color: getPlatformColor(result.platform) }}>
                                    {getPlatformIcon(result.platform)}
                                    <span>{result.platform}</span>
                                </span>
                                <span className="time-tag">
                                    {formatDistanceToNow(new Date(result.time), { addSuffix: true })}
                                </span>
                            </div>
                            <h3 className="result-title">{result.title}</h3>
                        </div>
                        <div className="card-border"></div>
                    </a>
                ))}
            </div>
        </div>
    );
};
