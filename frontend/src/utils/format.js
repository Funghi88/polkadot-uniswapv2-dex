import { formatEther, formatUnits } from 'viem'

/**
 * Format token amount with proper decimals
 */
export function formatTokenAmount(amount, decimals = 18, precision = 6) {
  if (!amount) return '0'
  try {
    const formatted = formatUnits(BigInt(amount), decimals)
    const num = parseFloat(formatted)
    
    if (num === 0) return '0'
    if (num < 0.000001) return '<0.000001'
    
    // Format with appropriate precision
    return num.toFixed(precision).replace(/\.?0+$/, '')
  } catch (error) {
    return '0'
  }
}

/**
 * Format USD value
 */
export function formatUSD(value) {
  if (!value || value === 0) return '$0.00'
  if (value < 0.01) return '<$0.01'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

/**
 * Format large numbers (e.g., 1.5M, 2.3K)
 */
export function formatCompact(value) {
  if (!value || value === 0) return '0'
  if (value < 1000) return value.toFixed(2)
  if (value < 1000000) return (value / 1000).toFixed(2) + 'K'
  if (value < 1000000000) return (value / 1000000).toFixed(2) + 'M'
  return (value / 1000000000).toFixed(2) + 'B'
}

/**
 * Format address (0x1234...5678)
 */
export function formatAddress(address) {
  if (!address) return ''
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

/**
 * Format percentage
 */
export function formatPercent(value, decimals = 2) {
  if (!value && value !== 0) return '0%'
  return `${parseFloat(value).toFixed(decimals)}%`
}
