export interface CPIEntry {
  year: number;
  index: number; // Normalized CPI
}

export interface CalculationResult {
  originalAmount: number;
  targetYear: number;
  convertedAmount: number;
  inflationFactor: number;
}

export interface GeminiContextResponse {
  text: string;
  items: string[]; // List of items purchasable
}
