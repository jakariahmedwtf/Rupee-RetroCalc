import React from 'react';

interface ResultsProps {
  amount: number;
  convertedAmount: number;
  year: number;
}

export const Results: React.FC<ResultsProps> = ({ amount, convertedAmount, year }) => {
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-IN', { 
      style: 'currency', 
      currency: 'INR',
      maximumFractionDigits: 2 
    }).format(val);

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
      <div className="flex flex-col md:flex-row items-center justify-between gap-8">
        {/* Today's Value (Source) - Left aligned on desktop */}
        <div className="text-center md:text-left">
          <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-1">Today's Value</p>
          <p className="text-3xl font-bold text-slate-800">{formatCurrency(amount)}</p>
        </div>
        
        <div className="flex flex-col items-center justify-center text-emerald-500">
          {/* Arrow points Down on mobile (Top Today -> Bottom Historical) and Right on desktop (Left Today -> Right Historical) */}
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 rotate-90 md:rotate-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
          <span className="text-xs font-medium mt-1 bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full">Time Travel</span>
        </div>

        {/* Historical Value (Target) - Right aligned on desktop */}
        <div className="text-center md:text-right">
          <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-1">Value in {year}</p>
          <p className="text-4xl md:text-5xl font-playfair font-bold text-emerald-700">{formatCurrency(convertedAmount)}</p>
        </div>
      </div>
    </div>
  );
};