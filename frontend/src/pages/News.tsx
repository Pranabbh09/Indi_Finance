import { useEffect, useState } from 'react';
import { fetchNews, type NewsArticle } from '../lib/api';

function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function News() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchNews(query || undefined)
      .then(setArticles)
      .catch(() => setError('Failed to load news. Please try again.'))
      .finally(() => setLoading(false));
  }, [query]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setQuery(inputValue.trim());
  }

  return (
    <div className="h-full overflow-y-auto px-4 py-6 max-w-4xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-white text-2xl font-semibold">Market News</h1>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            placeholder="Search news…"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="bg-[#1a1a2e] text-gray-200 text-sm rounded px-3 py-2 w-56 outline-none border border-[#2a2a3e] focus:border-[#2962FF] placeholder-gray-500"
          />
          <button
            type="submit"
            className="bg-[#2962FF] text-white text-sm px-4 py-2 rounded hover:bg-[#1e50d4] transition-colors"
          >
            Search
          </button>
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); setInputValue(''); }}
              className="text-gray-400 text-sm px-3 py-2 rounded border border-[#2a2a3e] hover:border-gray-500 transition-colors"
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {/* Loading skeletons */}
      {loading && (
        <div className="flex flex-col gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse flex gap-4 bg-[#1a1a2e] rounded-lg p-4">
              <div className="w-24 h-20 bg-[#2a2a3e] rounded shrink-0" />
              <div className="flex-1 flex flex-col gap-2 py-1">
                <div className="h-4 bg-[#2a2a3e] rounded w-4/5" />
                <div className="h-3 bg-[#2a2a3e] rounded w-full" />
                <div className="h-3 bg-[#2a2a3e] rounded w-3/4" />
                <div className="h-3 bg-[#2a2a3e] rounded w-1/3 mt-1" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-red-400">{error}</p>
          <button
            onClick={() => setQuery(query)}
            className="text-sm text-[#2962FF] hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && articles.length === 0 && (
        <div className="py-16 text-center text-gray-500">No articles found{query ? ` for "${query}"` : ''}.</div>
      )}

      {/* Articles grid */}
      {!loading && !error && articles.length > 0 && (
        <div className="flex flex-col gap-3">
          {articles.map((article, i) => (
            <a
              key={i}
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex gap-4 bg-[#1a1a2e] rounded-lg p-4 hover:bg-[#1f1f30] transition-colors border border-transparent hover:border-[#2a2a3e]"
            >
              {article.image && (
                <img
                  src={article.image}
                  alt=""
                  className="w-24 h-20 object-cover rounded shrink-0 bg-[#2a2a3e]"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              )}
              <div className="flex flex-col gap-1.5 min-w-0">
                <p className="text-gray-100 text-sm font-medium leading-snug line-clamp-2">
                  {article.title}
                </p>
                {article.description && (
                  <p className="text-gray-500 text-xs leading-snug line-clamp-2">
                    {article.description}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-auto pt-1">
                  <span className="text-[#2962FF] text-xs font-medium">{article.source}</span>
                  <span className="text-gray-600 text-xs">·</span>
                  <span className="text-gray-500 text-xs">{timeAgo(article.published_at)}</span>
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
