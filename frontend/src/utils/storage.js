/**
 * LocalStorage helpers for favorites and transaction history
 */

const FAVORITES_KEY = 'dex_favorite_tokens'
const HISTORY_KEY = 'dex_transaction_history'
const RECENT_TOKENS_KEY = 'dex_recent_tokens'

export function getFavoriteTokens() {
  try {
    const favorites = localStorage.getItem(FAVORITES_KEY)
    return favorites ? JSON.parse(favorites) : []
  } catch (error) {
    return []
  }
}

export function addFavoriteToken(address) {
  try {
    const favorites = getFavoriteTokens()
    if (!favorites.includes(address)) {
      favorites.push(address)
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
    }
  } catch (error) {
    console.error('Error adding favorite token:', error)
  }
}

export function removeFavoriteToken(address) {
  try {
    const favorites = getFavoriteTokens()
    const filtered = favorites.filter(addr => addr !== address)
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(filtered))
  } catch (error) {
    console.error('Error removing favorite token:', error)
  }
}

export function isFavoriteToken(address) {
  const favorites = getFavoriteTokens()
  return favorites.includes(address)
}

export function getTransactionHistory() {
  try {
    const history = localStorage.getItem(HISTORY_KEY)
    return history ? JSON.parse(history) : []
  } catch (error) {
    return []
  }
}

export function addTransaction(transaction) {
  try {
    const history = getTransactionHistory()
    history.unshift({
      ...transaction,
      timestamp: Date.now(),
      id: `${transaction.hash}-${Date.now()}`,
    })
    // Keep only last 100 transactions
    const limited = history.slice(0, 100)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(limited))
  } catch (error) {
    console.error('Error adding transaction:', error)
  }
}

export function getRecentTokens() {
  try {
    const recent = localStorage.getItem(RECENT_TOKENS_KEY)
    return recent ? JSON.parse(recent) : []
  } catch (error) {
    return []
  }
}

export function addRecentToken(address) {
  try {
    const recent = getRecentTokens()
    const filtered = recent.filter(addr => addr !== address)
    filtered.unshift(address)
    // Keep only last 10
    const limited = filtered.slice(0, 10)
    localStorage.setItem(RECENT_TOKENS_KEY, JSON.stringify(limited))
  } catch (error) {
    console.error('Error adding recent token:', error)
  }
}
