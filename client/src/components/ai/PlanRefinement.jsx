import React, { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';

export default function PlanRefinement({ onRefine, loading }) {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim() || loading) return;
    onRefine(message.trim());
    setMessage('');
  };

  const suggestions = [
    'Show me venues with better catering',
    'I need a larger capacity venue',
    'Find options within a lower budget',
    'Look for outdoor venues only',
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-6">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-primary" />
        <h3 className="font-display text-lg font-bold text-dark">Refine Your Plan</h3>
      </div>
      <p className="text-sm text-muted mb-4">
        Tell the AI what you'd like to change and it will update your recommendations instantly.
      </p>

      {/* Suggestions */}
      <div className="flex flex-wrap gap-2 mb-4">
        {suggestions.map(s => (
          <button
            key={s}
            type="button"
            onClick={() => setMessage(s)}
            className="min-h-[36px] px-3 py-1.5 rounded-full border border-gray-200 text-xs text-dark hover:border-primary hover:text-primary transition-colors text-left"
          >
            {s}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder="e.g. I need a venue for 300 guests with a pool…"
          className="flex-grow min-h-[44px] px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={!message.trim() || loading}
          className="flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          <span>Refine</span>
        </button>
      </form>
    </div>
  );
}
