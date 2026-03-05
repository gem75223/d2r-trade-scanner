import { useState } from 'react';
import axios from 'axios';
import { SearchForm } from './components/SearchForm/SearchForm';
import { ResultList } from './components/ResultList/ResultList';
import { TradeResult } from './types';
import './App.css';

function App() {
  const [results, setResults] = useState<TradeResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (keyword: string) => {
    setIsLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await axios.get(`http://localhost:3001/api/search?keyword=${encodeURIComponent(keyword)}`);
      if (response.data.success) {
        setResults(response.data.results);
      } else {
        setError(response.data.error || 'Failed to fetch data');
        setResults([]);
      }
    } catch (err) {
      console.error(err);
      setError('A connection error occurred. Make sure the Sanctuary (backend endpoint) is running.');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">D2R Trade Scanner</h1>
        <p className="app-subtitle">Search the realms of Sanctuary for your desired runes and items</p>
      </header>

      <main className="app-main">
        <SearchForm onSearch={handleSearch} isLoading={isLoading} />

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {hasSearched && !isLoading && !error && (
          <ResultList results={results} />
        )}
      </main>

      <footer className="app-footer">
        <p>Not affiliated with Blizzard Entertainment. Created for the D2R community.</p>
      </footer>
    </div>
  );
}

export default App;
