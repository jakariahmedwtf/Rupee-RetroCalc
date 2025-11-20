import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FULL_CPI_DATA, CURRENT_CPI, CURRENT_YEAR } from './constants';
import { Results } from './components/Results';
import { InflationChart } from './components/InflationChart';
import { fetchHistoricalContext } from './services/geminiService';

// Debounce helper
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export default function App() {
  const [amount, setAmount] = useState<number>(1000);
  const [targetYear, setTargetYear] = useState<number>(1947);
  const [convertedAmount, setConvertedAmount] = useState<number>(0);
  const [contextData, setContextData] = useState<{ narrative: string; items: string[] } | null>(null);
  const [isContextLoading, setIsContextLoading] = useState<boolean>(false);
  const [apiKeyMissing, setApiKeyMissing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Memoize calculation logic
  const calculateValue = useCallback((amt: number, year: number) => {
    const targetCPI = FULL_CPI_DATA.find(d => d.year === year)?.index || 1;
    const val = amt * (targetCPI / CURRENT_CPI);
    return val;
  }, []);

  // Update converted amount immediately on UI change
  useEffect(() => {
    setConvertedAmount(calculateValue(amount, targetYear));
  }, [amount, targetYear, calculateValue]);

  // Debounce input for API calls
  const debouncedAmount = useDebounce(amount, 800);
  const debouncedYear = useDebounce(targetYear, 800);

  useEffect(() => {
    if (process.env.API_KEY) {
      const fetchData = async () => {
        setIsContextLoading(true);
        setError(null);
        try {
          const val = calculateValue(debouncedAmount, debouncedYear);
          const data = await fetchHistoricalContext(debouncedYear, debouncedAmount, val);
          
          if (data) {
            setContextData(data);
            setError(null);
          } else {
            setContextData(null);
            setError("Unable to retrieve historical context. The service might be busy.");
          }
        } catch (err) {
          console.error(err);
          setContextData(null);
          setError("An unexpected error occurred while fetching data.");
        } finally {
          setIsContextLoading(false);
        }
      };
      fetchData();
    } else {
      setApiKeyMissing(true);
    }
  }, [debouncedAmount, debouncedYear, calculateValue]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (!isNaN(val) && val >= 0) {
      setAmount(val);
    }
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTargetYear(parseInt(e.target.value));
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans text-slate-900">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <div className="inline-block p-3 rounded-full bg-emerald-100 text-emerald-600 mb-4">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
               <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
             </svg>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-2 font-playfair">Rupee RetroCalc</h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Discover the purchasing power of today's currency in the past. 
            See how inflation has shaped the value of the Indian Rupee over the last two centuries.
          </p>
        </header>

        <main className="space-y-8">
          {/* Input Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Amount Input */}
              <div>
                <label htmlFor="amount" className="block text-sm font-medium text-slate-700 mb-2">
                  Enter Amount (INR)
                </label>
                <div className="relative rounded-md shadow-sm">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <span className="text-slate-500 sm:text-sm">₹</span>
                  </div>
                  <input
                    type="number"
                    name="amount"
                    id="amount"
                    className="block w-full rounded-lg border-slate-300 pl-7 py-3 text-slate-900 focus:border-emerald-500 focus:ring-emerald-500 sm:text-xl border"
                    placeholder="1000"
                    value={amount}
                    onChange={handleAmountChange}
                  />
                </div>
              </div>

              {/* Year Slider */}
              <div>
                <label htmlFor="year" className="flex justify-between text-sm font-medium text-slate-700 mb-2">
                  <span>Target Year</span>
                  <span className="text-emerald-600 font-bold">{targetYear}</span>
                </label>
                <input
                  type="range"
                  id="year"
                  min="1800"
                  max={CURRENT_YEAR}
                  value={targetYear}
                  onChange={handleYearChange}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>1800</span>
                  <span>1900</span>
                  <span>{CURRENT_YEAR}</span>
                </div>
              </div>

            </div>
          </div>

          {/* Results Display */}
          <Results amount={amount} convertedAmount={convertedAmount} year={targetYear} />

          {/* Chart */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
            <InflationChart currentAmount={amount} />
          </div>

          {/* Context Card (Gemini) */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl shadow-xl p-6 md:p-8 text-white relative overflow-hidden min-h-[300px]">
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold font-playfair">Historical Context</h3>
              </div>

              {error ? (
                <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-4 text-red-200">
                  <p className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {error}
                  </p>
                </div>
              ) : isContextLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-slate-700 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-700 rounded w-1/2"></div>
                  <div className="h-24 bg-slate-700/50 rounded-xl mt-6"></div>
                </div>
              ) : contextData ? (
                <div className="space-y-6 animate-fade-in">
                  <p className="text-slate-300 leading-relaxed text-lg">
                    {contextData.narrative}
                  </p>
                  
                  <div>
                    <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
                      Purchasing Power in {targetYear}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {contextData.items.map((item, idx) => (
                        <div key={idx} className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/5 text-sm text-emerald-100 flex items-start gap-2">
                          <span className="mt-1 block h-1.5 w-1.5 rounded-full bg-emerald-400 flex-shrink-0"></span>
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : apiKeyMissing ? (
                 <div className="text-slate-400 italic">
                  API Key not found. Historical context is disabled.
                 </div>
              ) : (
                <div className="text-slate-400 italic">
                  Loading historical data...
                </div>
              )}
            </div>
            
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl"></div>
          </div>

        </main>

        <footer className="mt-16 text-center text-slate-400 text-sm">
          <p>© {new Date().getFullYear()} Rupee RetroCalc. Inflation data is estimated for educational purposes.</p>
        </footer>
      </div>
    </div>
  );
}