import { useState, useEffect } from 'react'
import { createWalletClient, custom, formatEther } from 'viem'
import Button from '../Common/Button'
import CafeLogo from '../Common/CafeLogo'
import { getNetwork, LOCAL_NETWORK, POLKADOT_HUB_TESTNET } from '../../utils/network'
import './Header.css'

export default function Header({ account, setAccount, chainId, setChainId }) {
  const [nativeBalance, setNativeBalance] = useState('0')
  const [isConnecting, setIsConnecting] = useState(false)

  useEffect(() => {
    if (account && chainId) {
      loadBalance()
    }
  }, [account, chainId])

  const loadBalance = async () => {
    if (!account) return
    try {
      const network = getNetwork(chainId)
      const walletClient = createWalletClient({
        chain: network,
        transport: custom(window.ethereum),
      })
      const balance = await walletClient.getBalance({ address: account })
      setNativeBalance(formatEther(balance))
    } catch (error) {
      console.error('Error loading balance:', error)
    }
  }

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      alert('Please install MetaMask')
      return
    }

    setIsConnecting(true)
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      setAccount(accounts[0])

      const chainIdHex = await window.ethereum.request({ method: 'eth_chainId' })
      const currentChainId = parseInt(chainIdHex, 16)
      setChainId(currentChainId)

      const targetNetwork = currentChainId === LOCAL_NETWORK.id ? LOCAL_NETWORK : POLKADOT_HUB_TESTNET

      if (currentChainId !== targetNetwork.id) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: `0x${targetNetwork.id.toString(16)}` }],
          })
        } catch (switchError) {
          const addParams = {
            chainId: `0x${targetNetwork.id.toString(16)}`,
            chainName: targetNetwork.name,
            nativeCurrency: targetNetwork.nativeCurrency,
            rpcUrls: targetNetwork.rpcUrls.default.http,
          }

          if (targetNetwork.blockExplorers) {
            addParams.blockExplorerUrls = [targetNetwork.blockExplorers.default.url]
          }

          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [addParams],
          })
        }
      }

      // Network changed, update chainId
      setChainId(targetNetwork.id)
    } catch (error) {
      console.error('Error connecting wallet:', error)
      alert('Failed to connect wallet')
    } finally {
      setIsConnecting(false)
    }
  }

  const getNetworkName = () => {
    if (chainId === LOCAL_NETWORK.id) return 'Hardhat Local'
    if (chainId === POLKADOT_HUB_TESTNET.id) return 'Polkadot Hub TestNet'
    return `Chain ${chainId}`
  }

  const getNetworkSymbol = () => {
    if (chainId === LOCAL_NETWORK.id) return 'ETH'
    if (chainId === POLKADOT_HUB_TESTNET.id) return 'PAS'
    return 'ETH'
  }

  return (
    <header className="app-header">
      <div className="header-container">
        <div className="header-brand">
          <CafeLogo size={36} />
          <h1 className="header-title">Cafè DEX</h1>
        </div>

        <div className="header-actions">
          {account ? (
            <>
              <div className="header-info">
                <div className="network-badge">
                  <span className="network-dot"></span>
                  {getNetworkName()}
                </div>
                <div className="balance-display">
                  {parseFloat(nativeBalance).toFixed(4)} {getNetworkSymbol()}
                </div>
                <div className="account-display">
                  {account.slice(0, 6)}...{account.slice(-4)}
                </div>
              </div>
            </>
          ) : (
            <Button onClick={connectWallet} loading={isConnecting} variant="primary">
              {isConnecting ? 'Connecting...' : 'Connect Wallet'}
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
