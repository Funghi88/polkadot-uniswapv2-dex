// Default slippage tolerance options (in percentage)
export const SLIPPAGE_OPTIONS = [
  { label: '0.1%', value: 0.1 },
  { label: '0.5%', value: 0.5 },
  { label: '1%', value: 1 },
  { label: '3%', value: 3 },
]

// Default deadline options (in minutes)
export const DEADLINE_OPTIONS = [
  { label: '10 min', value: 10 },
  { label: '20 min', value: 20 },
  { label: '30 min', value: 30 },
  { label: '60 min', value: 60 },
]

// Quick input percentage options
export const QUICK_INPUT_OPTIONS = [25, 50, 75, 100]

// Price impact thresholds
export const PRICE_IMPACT_LOW = 0.5   // Green
export const PRICE_IMPACT_MEDIUM = 2  // Yellow
export const PRICE_IMPACT_HIGH = 5    // Red

// Default values
export const DEFAULT_SLIPPAGE = 0.5
export const DEFAULT_DEADLINE = 20

// Optional USD rates for display (~$X.XX). Set to 0 to hide.
export const TOKEN_A_USD_RATE = 0
export const TOKEN_B_USD_RATE = 0
