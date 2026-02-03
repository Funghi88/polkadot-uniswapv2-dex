/**
 * Calculate price impact percentage
 * Formula: (amountOut - expectedAmountOut) / expectedAmountOut * 100
 */
export function calculatePriceImpact(amountIn, amountOut, reserveIn, reserveOut) {
  if (!amountIn || !reserveIn || !reserveOut || reserveIn === 0 || reserveOut === 0) {
    return 0
  }

  // Calculate expected output using constant product formula
  // (x + Δx) * (y - Δy) = x * y
  // Δy = (y * Δx) / (x + Δx)
  const amountInWithFee = BigInt(amountIn) * 997n / 1000n
  const expectedOut = (amountInWithFee * BigInt(reserveOut)) / (BigInt(reserveIn) * 1000n + amountInWithFee)
  
  if (expectedOut === 0n) return 0
  
  const impact = Number((BigInt(amountOut) - expectedOut) * 10000n / expectedOut) / 100
  
  return Math.abs(impact)
}

/**
 * Get price impact color based on percentage
 */
export function getPriceImpactColor(impact) {
  if (impact < 0.5) return 'success' // Green
  if (impact < 2) return 'warning'   // Yellow
  return 'danger'                     // Red
}

/**
 * Calculate minimum output with slippage
 */
export function calculateMinOutput(amountOut, slippagePercent) {
  if (!amountOut) return 0n
  const slippage = BigInt(Math.floor(slippagePercent * 100))
  return (BigInt(amountOut) * (10000n - slippage)) / 10000n
}

/**
 * Calculate optimal amounts for adding liquidity
 */
export function calculateOptimalAmounts(
  amountADesired,
  amountBDesired,
  reserveA,
  reserveB
) {
  if (reserveA === 0n || reserveB === 0n) {
    return { amountA: amountADesired, amountB: amountBDesired }
  }

  const amountBOptimal = (amountADesired * reserveB) / reserveA
  if (amountBOptimal <= amountBDesired) {
    return { amountA: amountADesired, amountB: amountBOptimal }
  }

  const amountAOptimal = (amountBDesired * reserveA) / reserveB
  return { amountA: amountAOptimal, amountB: amountBDesired }
}
