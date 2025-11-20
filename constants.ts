import { CPIEntry } from './types';

// Approximate Historical CPI Data for India (Normalized to 2024 approx base)
// This is a composite index estimation based on historical inflation rates and CII data.
// Real historical data pre-1950 is estimated based on gold prices and wholesale indices.
export const CPI_DATA: CPIEntry[] = [
  { year: 1800, index: 0.15 }, // Estimated British Raj early era
  { year: 1810, index: 0.16 },
  { year: 1820, index: 0.17 },
  { year: 1830, index: 0.18 },
  { year: 1840, index: 0.20 },
  { year: 1850, index: 0.22 },
  { year: 1857, index: 0.25 }, // 1857 Rebellion era
  { year: 1860, index: 0.26 },
  { year: 1870, index: 0.30 },
  { year: 1880, index: 0.35 },
  { year: 1890, index: 0.40 },
  { year: 1900, index: 0.45 },
  { year: 1905, index: 0.50 },
  { year: 1910, index: 0.60 },
  { year: 1915, index: 0.85 }, // WWI Inflation
  { year: 1920, index: 1.2 },
  { year: 1925, index: 1.1 },
  { year: 1930, index: 0.9 }, // Great Depression
  { year: 1935, index: 0.95 },
  { year: 1940, index: 1.1 },
  { year: 1945, index: 2.8 }, // WWII Inflation
  { year: 1947, index: 3.2 }, // Independence
  { year: 1950, index: 3.5 },
  { year: 1955, index: 3.2 },
  { year: 1960, index: 4.1 },
  { year: 1965, index: 5.8 },
  { year: 1970, index: 7.5 },
  { year: 1975, index: 12.5 },
  { year: 1980, index: 16.8 },
  { year: 1985, index: 24.5 },
  { year: 1990, index: 35.2 },
  { year: 1995, index: 55.6 },
  { year: 2000, index: 78.5 },
  { year: 2005, index: 98.2 },
  { year: 2010, index: 145.0 },
  { year: 2015, index: 205.0 },
  { year: 2020, index: 265.0 },
  { year: 2024, index: 320.0 }, // Estimated current
];

// Interpolate missing years for smoother graphing/calculation
export const FULL_CPI_DATA: CPIEntry[] = [];
for (let year = 1800; year <= 2024; year++) {
  const exactMatch = CPI_DATA.find((d) => d.year === year);
  if (exactMatch) {
    FULL_CPI_DATA.push(exactMatch);
  } else {
    // Linear interpolation
    const lower = CPI_DATA.filter((d) => d.year < year).pop()!;
    const upper = CPI_DATA.find((d) => d.year > year)!;
    const range = upper.year - lower.year;
    const progress = year - lower.year;
    const interpolatedIndex = lower.index + (upper.index - lower.index) * (progress / range);
    FULL_CPI_DATA.push({ year, index: interpolatedIndex });
  }
}

export const CURRENT_YEAR = 2024;
export const CURRENT_CPI = FULL_CPI_DATA.find(d => d.year === CURRENT_YEAR)?.index || 320.0;