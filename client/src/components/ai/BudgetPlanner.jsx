import React, { useState, useMemo } from 'react';
import { formatPrice } from '../../utils/validation';
import { TrendingUp, Info } from 'lucide-react';

const CATEGORY_ICONS = {
  Venue: '🏛️',
  Catering: '🍽️',
  Decoration: '💐',
  Photography: '📸',
  Entertainment: '🎵',
  Transportation: '🚌',
  Miscellaneous: '📋',
};

export default function BudgetPlanner({ budgetPlan }) {
  const { categories: initialCategories, totalBudget, perPersonCost } = budgetPlan;

  const [amounts, setAmounts] = useState(() =>
    Object.fromEntries(initialCategories.map(c => [c.category, c.estimatedAmount]))
  );

  const spent = useMemo(() => Object.values(amounts).reduce((s, v) => s + (Number(v) || 0), 0), [amounts]);
  const remaining = totalBudget - spent;
  const isOver = remaining < 0;

  const handleChange = (category, value) => {
    const num = Math.max(0, Number(value) || 0);
    setAmounts(prev => ({ ...prev, [category]: num }));
  };

  const reset = () => {
    setAmounts(Object.fromEntries(initialCategories.map(c => [c.category, c.estimatedAmount])));
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-primary p-6 text-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-bold mb-1">Budget Breakdown</h3>
            <p className="text-white/70 text-sm">Edit amounts to customise your plan</p>
          </div>
          <div className="text-right">
            <p className="text-white/70 text-xs mb-1">Total Budget</p>
            <p className="font-display text-2xl font-bold">{formatPrice(totalBudget)}</p>
            {perPersonCost && (
              <p className="text-white/60 text-xs mt-0.5">{formatPrice(perPersonCost)} per person</p>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-5">
          <div className="flex justify-between text-xs text-white/70 mb-1.5">
            <span>Allocated: {formatPrice(spent)}</span>
            <span className={isOver ? 'text-red-300' : 'text-green-300'}>
              {isOver ? `Over by ${formatPrice(Math.abs(remaining))}` : `Remaining: ${formatPrice(remaining)}`}
            </span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${isOver ? 'bg-red-400' : 'bg-gold'}`}
              style={{ width: `${Math.min(100, (spent / totalBudget) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="divide-y divide-gray-50">
        {initialCategories.map(cat => {
          const currentAmount = Number(amounts[cat.category]) || 0;
          const barWidth = totalBudget > 0 ? Math.min(100, (currentAmount / totalBudget) * 100) : 0;
          return (
            <div key={cat.category} className="gsap-ai-item p-4 hover:bg-gray-50/50 transition-colors">
              <div className="flex items-start gap-3">
                <span className="text-2xl flex-shrink-0 mt-0.5">{CATEGORY_ICONS[cat.category] || '📌'}</span>
                <div className="flex-grow min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div>
                      <span className="font-semibold text-dark text-sm">{cat.category}</span>
                      <span className="ml-2 text-xs text-muted">({cat.percentage}%)</span>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <span className="text-xs text-muted">₹</span>
                      <input
                        type="number"
                        value={currentAmount}
                        onChange={e => handleChange(cat.category, e.target.value)}
                        min="0"
                        className="w-24 sm:w-28 min-h-[40px] text-right text-sm font-semibold text-dark border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary/30 focus:border-primary"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-muted mb-2">{cat.description}</p>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary/60 rounded-full transition-all duration-300"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-4">
        <div className="flex items-start gap-2 text-xs text-muted">
          <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          <span>These are planning estimates. Actual costs may vary based on vendors, season and location.</span>
        </div>
        <button
          onClick={reset}
          className="text-xs text-primary font-medium hover:underline flex-shrink-0"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
