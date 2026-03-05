import React, { useState } from 'react';
import { Search } from 'lucide-react';
import './SearchForm.css';

interface SearchFormProps {
    onSearch: (keyword: string) => void;
    isLoading: boolean;
}

export const SearchForm: React.FC<SearchFormProps> = ({ onSearch, isLoading }) => {
    const [keyword, setKeyword] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (keyword.trim()) {
            onSearch(keyword.trim());
        }
    };

    return (
        <div className="search-container">
            <form onSubmit={handleSubmit} className="search-form">
                <div className="input-wrapper">
                    <input
                        type="text"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        placeholder="Enter rune or item name (e.g. Ber, Jah, Shako)..."
                        className="search-input"
                        disabled={isLoading}
                    />
                    <button type="submit" className="search-button" disabled={isLoading || !keyword.trim()}>
                        {isLoading ? (
                            <div className="spinner"></div>
                        ) : (
                            <Search size={20} />
                        )}
                        <span>Search</span>
                    </button>
                </div>
            </form>
        </div>
    );
};
