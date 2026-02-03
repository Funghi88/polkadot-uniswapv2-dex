import { useState, useEffect } from 'react'
import { createWalletClient, createPublicClient, http, formatEther, parseEther, custom } from 'viem'
import Modal from './components/Common/Modal'
import Header from './components/Layout/Header'
import Card from './components/Common/Card'
import Button from './components/Common/Button'
import Input from './components/Common/Input'
import { getNetwork, LOCAL_NETWORK, POLKADOT_HUB_TESTNET } from './utils/network'
import { SLIPPAGE_OPTIONS, DEADLINE_OPTIONS, TOKEN_A_USD_RATE, TOKEN_B_USD_RATE } from './utils/constants'
import { calculateMinOutput, calculatePriceImpact } from './utils/calculations'
import './App.css'

// Network configs moved to utils/network.js

// Contract ABIs (simplified)
const FACTORY_ABI = [
  {
    inputs: [{ name: 'tokenA', type: 'address' }, { name: 'tokenB', type: 'address' }],
    name: 'createPair',
    outputs: [{ name: 'pair', type: 'address' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: 'tokenA', type: 'address' }, { name: 'tokenB', type: 'address' }],
    name: 'getPair',
    outputs: [{ name: 'pair', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'allPairsLength',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: '', type: 'uint256' }],
    name: 'allPairs',
    outputs: [{ name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
]

const ERC20_ABI = [
  {
    inputs: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }],
    name: 'approve',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'symbol',
    outputs: [{ name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'decimals',
    outputs: [{ name: '', type: 'uint8' }],
    stateMutability: 'view',
    type: 'function',
  },
]

const PAIR_ABI = [
  {
    inputs: [],
    name: 'token0',
    outputs: [{ name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'token1',
    outputs: [{ name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'getReserves',
    outputs: [
      { name: '_reserve0', type: 'uint112' },
      { name: '_reserve1', type: 'uint112' },
      { name: '_blockTimestampLast', type: 'uint32' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'totalSupply',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
]

const ROUTER_ABI = [
  {
    inputs: [
      { name: 'tokenA', type: 'address' },
      { name: 'tokenB', type: 'address' },
      { name: 'amountADesired', type: 'uint256' },
      { name: 'amountBDesired', type: 'uint256' },
      { name: 'amountAMin', type: 'uint256' },
      { name: 'amountBMin', type: 'uint256' },
      { name: 'to', type: 'address' },
      { name: 'deadline', type: 'uint256' },
    ],
    name: 'addLiquidity',
    outputs: [
      { name: 'amountA', type: 'uint256' },
      { name: 'amountB', type: 'uint256' },
      { name: 'liquidity', type: 'uint256' },
    ],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'tokenA', type: 'address' },
      { name: 'tokenB', type: 'address' },
      { name: 'liquidity', type: 'uint256' },
      { name: 'amountAMin', type: 'uint256' },
      { name: 'amountBMin', type: 'uint256' },
      { name: 'to', type: 'address' },
      { name: 'deadline', type: 'uint256' },
    ],
    name: 'removeLiquidity',
    outputs: [
      { name: 'amountA', type: 'uint256' },
      { name: 'amountB', type: 'uint256' },
    ],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'amountIn', type: 'uint256' },
      { name: 'amountOutMin', type: 'uint256' },
      { name: 'path', type: 'address[]' },
      { name: 'to', type: 'address' },
      { name: 'deadline', type: 'uint256' },
    ],
    name: 'swapExactTokensForTokens',
    outputs: [{ name: 'amounts', type: 'uint256[]' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'amountIn', type: 'uint256' },
      { name: 'path', type: 'address[]' },
    ],
    name: 'getAmountsOut',
    outputs: [{ name: 'amounts', type: 'uint256[]' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: 'amountOut', type: 'uint256' },
      { name: 'path', type: 'address[]' },
    ],
    name: 'getAmountsIn',
    outputs: [{ name: 'amounts', type: 'uint256[]' }],
    stateMutability: 'view',
    type: 'function',
  },
  // Native token swap functions
  {
    inputs: [
      { name: 'amountOutMin', type: 'uint256' },
      { name: 'path', type: 'address[]' },
      { name: 'to', type: 'address' },
      { name: 'deadline', type: 'uint256' },
    ],
    name: 'swapExactETHForTokens',
    outputs: [{ name: 'amounts', type: 'uint256[]' }],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'amountOut', type: 'uint256' },
      { name: 'amountInMax', type: 'uint256' },
      { name: 'path', type: 'address[]' },
      { name: 'to', type: 'address' },
      { name: 'deadline', type: 'uint256' },
    ],
    name: 'swapTokensForExactETH',
    outputs: [{ name: 'amounts', type: 'uint256[]' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'amountIn', type: 'uint256' },
      { name: 'amountOutMin', type: 'uint256' },
      { name: 'path', type: 'address[]' },
      { name: 'to', type: 'address' },
      { name: 'deadline', type: 'uint256' },
    ],
    name: 'swapExactTokensForETH',
    outputs: [{ name: 'amounts', type: 'uint256[]' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'amountOut', type: 'uint256' },
      { name: 'path', type: 'address[]' },
      { name: 'to', type: 'address' },
      { name: 'deadline', type: 'uint256' },
    ],
    name: 'swapETHForExactTokens',
    outputs: [{ name: 'amounts', type: 'uint256[]' }],
    stateMutability: 'payable',
    type: 'function',
  },
  // Native token liquidity functions
  {
    inputs: [
      { name: 'token', type: 'address' },
      { name: 'amountTokenDesired', type: 'uint256' },
      { name: 'amountTokenMin', type: 'uint256' },
      { name: 'amountETHMin', type: 'uint256' },
      { name: 'to', type: 'address' },
      { name: 'deadline', type: 'uint256' },
    ],
    name: 'addLiquidityETH',
    outputs: [
      { name: 'amountToken', type: 'uint256' },
      { name: 'amountETH', type: 'uint256' },
      { name: 'liquidity', type: 'uint256' },
    ],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'token', type: 'address' },
      { name: 'liquidity', type: 'uint256' },
      { name: 'amountTokenMin', type: 'uint256' },
      { name: 'amountETHMin', type: 'uint256' },
      { name: 'to', type: 'address' },
      { name: 'deadline', type: 'uint256' },
    ],
    name: 'removeLiquidityETH',
    outputs: [
      { name: 'amountToken', type: 'uint256' },
      { name: 'amountETH', type: 'uint256' },
    ],
    stateMutability: 'nonpayable',
    type: 'function',
  },
]

function App() {
  const [account, setAccount] = useState(null)
  const [chainId, setChainId] = useState(null)
  const [factoryAddress, setFactoryAddress] = useState('')
  const [routerAddress, setRouterAddress] = useState('')
  const [tokenAAddress, setTokenAAddress] = useState('')
  const [tokenBAddress, setTokenBAddress] = useState('')
  const [pools, setPools] = useState([])
  const [loading, setLoading] = useState(false)
  
  // Modal state
  const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'info', details: null })
  
  // Enhanced features state
  const [activeTab, setActiveTab] = useState('swap')
  const [slippageTolerance, setSlippageTolerance] = useState(0.5)
  const [deadline, setDeadline] = useState(20)

  // Token/LP balances for current pair
  const [tokenABalance, setTokenABalance] = useState(0n)
  const [tokenBBalance, setTokenBBalance] = useState(0n)
  const [lpBalance, setLpBalance] = useState(0n)
  const [pairAddress, setPairAddress] = useState(null)

  // Swap form (for live quote)
  const [swapAmountIn, setSwapAmountIn] = useState('')
  const [swapTokenIn, setSwapTokenIn] = useState('')
  const [swapTokenOut, setSwapTokenOut] = useState('')
  const [swapQuote, setSwapQuote] = useState({ expectedOut: null, priceImpact: null })

  // Remove liquidity amount (controlled for % buttons)
  const [liquidityAmount, setLiquidityAmount] = useState('')

  // Add liquidity amounts (controlled for suggested B)
  const [addAmountA, setAddAmountA] = useState('')
  const [addAmountB, setAddAmountB] = useState('')
  const [suggestedB, setSuggestedB] = useState(null)
  const [estimatedLp, setEstimatedLp] = useState(null)
  const [balanceRefresh, setBalanceRefresh] = useState(0)
  const [copiedId, setCopiedId] = useState(null)

  const copyAddress = (text, id) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    })
  }

  // Deployment addresses per chain (31337 = local, 420420417 = Polkadot Hub TestNet)
  const [deploymentByChain, setDeploymentByChain] = useState({})

  // Load deployment addresses (multi-chain: keyed by chainId)
  useEffect(() => {
    fetch('/deployment-addresses.json')
      .then(res => res.json())
      .then(data => {
        setDeploymentByChain(data)
      })
      .catch(() => {})
  }, [])

  // Apply addresses for current chain (default to testnet so Create Pool works when connected to testnet)
  useEffect(() => {
    const id = chainId ?? POLKADOT_HUB_TESTNET.id
    const addrs = deploymentByChain[String(id)] ?? deploymentByChain[id]
    if (addrs) {
      setFactoryAddress(addrs.factory || '')
      setRouterAddress(addrs.router || '')
      setTokenAAddress(addrs.tokenA || '')
      setTokenBAddress(addrs.tokenB || '')
      setSwapTokenIn(addrs.tokenA || '')
      setSwapTokenOut(addrs.tokenB || '')
    }
  }, [chainId, deploymentByChain])

  // Reload pools when contract addresses or account change (e.g. after switching chain)
  useEffect(() => {
    if (factoryAddress && account) loadPools()
  }, [factoryAddress, account])

  // When user switches network in wallet, update chainId so addresses stay in sync
  useEffect(() => {
    if (typeof window.ethereum === 'undefined') return
    const handler = (hex) => {
      setChainId(parseInt(hex, 16))
    }
    window.ethereum.on('chainChanged', handler)
    return () => window.ethereum.removeListener?.('chainChanged', handler)
  }, [])

  // Fetch token A/B and LP balances + pair address when account and addresses are set
  useEffect(() => {
    if (!account || !factoryAddress || !tokenAAddress || !tokenBAddress) {
      setTokenABalance(0n)
      setTokenBBalance(0n)
      setLpBalance(0n)
      setPairAddress(null)
      return
    }
    const network = getNetwork(chainId || POLKADOT_HUB_TESTNET.id)
    const publicClient = createPublicClient({ chain: network, transport: http() })
    const run = async () => {
      try {
        const [pair, balA, balB] = await Promise.all([
          publicClient.readContract({
            address: factoryAddress,
            abi: FACTORY_ABI,
            functionName: 'getPair',
            args: [tokenAAddress, tokenBAddress],
          }),
          publicClient.readContract({
            address: tokenAAddress,
            abi: ERC20_ABI,
            functionName: 'balanceOf',
            args: [account],
          }),
          publicClient.readContract({
            address: tokenBAddress,
            abi: ERC20_ABI,
            functionName: 'balanceOf',
            args: [account],
          }),
        ])
        setPairAddress(pair)
        setTokenABalance(balA ?? 0n)
        setTokenBBalance(balB ?? 0n)
        if (pair && pair !== '0x0000000000000000000000000000000000000000') {
          const lp = await publicClient.readContract({
            address: pair,
            abi: ERC20_ABI,
            functionName: 'balanceOf',
            args: [account],
          })
          setLpBalance(lp ?? 0n)
        } else {
          setLpBalance(0n)
        }
      } catch {
        setTokenABalance(0n)
        setTokenBBalance(0n)
        setLpBalance(0n)
        setPairAddress(null)
      }
    }
    run()
  }, [account, factoryAddress, tokenAAddress, tokenBAddress, chainId, balanceRefresh])

  // Fetch swap quote (expected out + price impact) when swap form has valid input
  useEffect(() => {
    if (!routerAddress || !swapAmountIn || !swapTokenIn?.startsWith('0x') || !swapTokenOut?.startsWith('0x')) {
      setSwapQuote({ expectedOut: null, priceImpact: null })
      return
    }
    const amount = parseFloat(swapAmountIn)
    if (!amount || amount <= 0) {
      setSwapQuote({ expectedOut: null, priceImpact: null })
      return
    }
    const network = getNetwork(chainId || POLKADOT_HUB_TESTNET.id)
    const publicClient = createPublicClient({ chain: network, transport: http() })
    const run = async () => {
      try {
        const path = [swapTokenIn, swapTokenOut]
        const amounts = await publicClient.readContract({
          address: routerAddress,
          abi: ROUTER_ABI,
          functionName: 'getAmountsOut',
          args: [parseEther(swapAmountIn), path],
        })
        const expectedOut = amounts[1]
        let priceImpact = null
        if (factoryAddress) {
          const pairAddr = await publicClient.readContract({
            address: factoryAddress,
            abi: FACTORY_ABI,
            functionName: 'getPair',
            args: [swapTokenIn, swapTokenOut],
          })
          if (pairAddr && pairAddr !== '0x0000000000000000000000000000000000000000') {
            const reserves = await publicClient.readContract({
              address: pairAddr,
              abi: PAIR_ABI,
              functionName: 'getReserves',
            })
            priceImpact = calculatePriceImpact(
              parseEther(swapAmountIn),
              expectedOut,
              reserves[0],
              reserves[1]
            )
          }
        }
        setSwapQuote({ expectedOut, priceImpact })
      } catch {
        setSwapQuote({ expectedOut: null, priceImpact: null })
      }
    }
    run()
  }, [routerAddress, factoryAddress, swapAmountIn, swapTokenIn, swapTokenOut, chainId])

  // Suggested Token B for add liquidity (when pool exists and amount A is entered)
  useEffect(() => {
    if (!pairAddress || pairAddress === '0x0000000000000000000000000000000000000000' || !addAmountA) {
      setSuggestedB(null)
      return
    }
    const amountA = parseFloat(addAmountA)
    if (!amountA || amountA <= 0) {
      setSuggestedB(null)
      return
    }
    const network = getNetwork(chainId || POLKADOT_HUB_TESTNET.id)
    const publicClient = createPublicClient({ chain: network, transport: http() })
    const run = async () => {
      try {
        const [token0, reserves] = await Promise.all([
          publicClient.readContract({ address: pairAddress, abi: PAIR_ABI, functionName: 'token0' }),
          publicClient.readContract({ address: pairAddress, abi: PAIR_ABI, functionName: 'getReserves' }),
        ])
        const reserveA = token0.toLowerCase() === tokenAAddress.toLowerCase() ? reserves[0] : reserves[1]
        const reserveB = token0.toLowerCase() === tokenAAddress.toLowerCase() ? reserves[1] : reserves[0]
        if (reserveA === 0n) {
          setSuggestedB(null)
          return
        }
        const amountADesired = parseEther(addAmountA)
        const amountBOptimal = (amountADesired * reserveB) / reserveA
        setSuggestedB(amountBOptimal)
      } catch {
        setSuggestedB(null)
      }
    }
    run()
  }, [pairAddress, tokenAAddress, addAmountA, chainId])

  // Estimated LP tokens when adding liquidity (existing pool only)
  useEffect(() => {
    if (!pairAddress || pairAddress === '0x0000000000000000000000000000000000000000' || !addAmountA || !addAmountB) {
      setEstimatedLp(null)
      return
    }
    const a = parseFloat(addAmountA)
    const b = parseFloat(addAmountB)
    if (!a || !b || a <= 0 || b <= 0) {
      setEstimatedLp(null)
      return
    }
    const network = getNetwork(chainId || POLKADOT_HUB_TESTNET.id)
    const publicClient = createPublicClient({ chain: network, transport: http() })
    const run = async () => {
      try {
        const [token0Addr, totalSupply, reserves] = await Promise.all([
          publicClient.readContract({ address: pairAddress, abi: PAIR_ABI, functionName: 'token0' }),
          publicClient.readContract({ address: pairAddress, abi: PAIR_ABI, functionName: 'totalSupply' }),
          publicClient.readContract({ address: pairAddress, abi: PAIR_ABI, functionName: 'getReserves' }),
        ])
        if (totalSupply === 0n) {
          setEstimatedLp(null)
          return
        }
        const reserveA = token0Addr?.toLowerCase() === tokenAAddress.toLowerCase() ? reserves[0] : reserves[1]
        const reserveB = token0Addr?.toLowerCase() === tokenAAddress.toLowerCase() ? reserves[1] : reserves[0]
        const amountA = parseEther(addAmountA)
        const amountB = parseEther(addAmountB)
        const lpA = (amountA * totalSupply) / reserveA
        const lpB = (amountB * totalSupply) / reserveB
        const lp = lpA < lpB ? lpA : lpB
        setEstimatedLp(lp)
      } catch {
        setEstimatedLp(null)
      }
    }
    run()
  }, [pairAddress, tokenAAddress, addAmountA, addAmountB, chainId])

  // Prevent scrolling when on empty state (homepage), allow scrolling on function page
  useEffect(() => {
    if (!account) {
      // Homepage: prevent scrolling
      document.body.style.overflow = 'hidden';
      document.body.style.height = '100vh';
      document.documentElement.style.overflow = 'hidden';
      document.documentElement.style.height = '100vh';
    } else {
      // Function page: explicitly allow scrolling
      document.body.style.overflow = 'auto';
      document.body.style.height = 'auto';
      document.body.style.minHeight = '100vh';
      document.documentElement.style.overflow = 'auto';
      document.documentElement.style.height = 'auto';
      document.documentElement.style.minHeight = '100vh';
    }
    return () => {
      // Cleanup: restore default scrolling
      document.body.style.overflow = '';
      document.body.style.height = '';
      document.body.style.minHeight = '';
      document.documentElement.style.overflow = '';
      document.documentElement.style.height = '';
      document.documentElement.style.minHeight = '';
    };
  }, [account]);

  const connectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
        setAccount(accounts[0])
        
        const chainId = await window.ethereum.request({ method: 'eth_chainId' })
        setChainId(parseInt(chainId, 16))

        const currentChainId = parseInt(chainId, 16)
        const targetNetwork = currentChainId === LOCAL_NETWORK.id ? LOCAL_NETWORK : POLKADOT_HUB_TESTNET
        
        // Switch to the correct network if not already connected
        if (currentChainId !== targetNetwork.id) {
          try {
            await window.ethereum.request({
              method: 'wallet_switchEthereumChain',
              params: [{ chainId: `0x${targetNetwork.id.toString(16)}` }],
            })
          } catch (switchError) {
            // Chain doesn't exist, add it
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

        const newChainId = await window.ethereum.request({ method: 'eth_chainId' })
        setChainId(parseInt(newChainId, 16))
        // Pools load via useEffect when factoryAddress + account are set
      } catch (error) {
        console.error('Error connecting wallet:', error)
        setModal({
          isOpen: true,
          title: 'Connection Failed',
          message: 'Failed to connect wallet. Please try again.',
          type: 'error',
          details: { 'Error': error.message }
        })
      }
    } else {
      setModal({
        isOpen: true,
        title: 'MetaMask Required',
        message: 'Please install MetaMask to use this application.',
        type: 'warning'
      })
    }
  }

  const loadPools = async () => {
    if (!factoryAddress || !account) return

    try {
      const currentNetwork = getNetwork(chainId || POLKADOT_HUB_TESTNET.id)
      const publicClient = createPublicClient({
        chain: currentNetwork,
        transport: http(),
      })

      const length = await publicClient.readContract({
        address: factoryAddress,
        abi: FACTORY_ABI,
        functionName: 'allPairsLength',
      })

      const poolPromises = []
      for (let i = 0; i < Number(length); i++) {
        poolPromises.push(
          publicClient.readContract({
            address: factoryAddress,
            abi: FACTORY_ABI,
            functionName: 'allPairs',
            args: [BigInt(i)],
          })
        )
      }

      const pairAddresses = await Promise.all(poolPromises)
      const poolDetails = await Promise.all(
        pairAddresses.map(async (pairAddress) => {
          const [token0, token1, reserves] = await Promise.all([
            publicClient.readContract({
              address: pairAddress,
              abi: PAIR_ABI,
              functionName: 'token0',
            }),
            publicClient.readContract({
              address: pairAddress,
              abi: PAIR_ABI,
              functionName: 'token1',
            }),
            publicClient.readContract({
              address: pairAddress,
              abi: PAIR_ABI,
              functionName: 'getReserves',
            }),
          ])

          const [symbol0, symbol1] = await Promise.all([
            publicClient.readContract({
              address: token0,
              abi: ERC20_ABI,
              functionName: 'symbol',
            }).catch(() => 'Unknown'),
            publicClient.readContract({
              address: token1,
              abi: ERC20_ABI,
              functionName: 'symbol',
            }).catch(() => 'Unknown'),
          ])

          return {
            address: pairAddress,
            token0: { address: token0, symbol: symbol0 },
            token1: { address: token1, symbol: symbol1 },
            reserve0: reserves[0],
            reserve1: reserves[1],
          }
        })
      )

      setPools(poolDetails)
    } catch (error) {
      console.error('Error loading pools:', error)
    }
  }

  const createPool = async () => {
    if (!tokenAAddress || !tokenBAddress || !factoryAddress) {
      setModal({
        isOpen: true,
        title: 'Missing Information',
        message: 'Please set all contract addresses (Factory, Token A, Token B)',
        type: 'warning'
      })
      return
    }

    if (!tokenAAddress.startsWith('0x') || !tokenBAddress.startsWith('0x')) {
      setModal({
        isOpen: true,
        title: 'Invalid Address',
        message: 'Token addresses must be valid Ethereum addresses starting with 0x',
        type: 'error'
      })
      return
    }

    setLoading(true)
    try {
      const currentNetwork = getNetwork(chainId || POLKADOT_HUB_TESTNET.id)
      const walletClient = createWalletClient({
        chain: currentNetwork,
        transport: custom(window.ethereum),
      })

      const publicClient = createPublicClient({
        chain: currentNetwork,
        transport: http(),
      })

      // Check if pair already exists
      const existingPair = await publicClient.readContract({
        address: factoryAddress,
        abi: FACTORY_ABI,
        functionName: 'getPair',
        args: [tokenAAddress, tokenBAddress],
      })

      if (existingPair && existingPair !== '0x0000000000000000000000000000000000000000') {
        setModal({
          isOpen: true,
          title: 'Pool Already Exists',
          message: 'A pool for these tokens already exists.',
          type: 'info',
          details: {
            'Pair Address': existingPair,
            'Token A': tokenAAddress,
            'Token B': tokenBAddress,
          }
        })
        setLoading(false)
        return
      }

      // Validate addresses are different
      if (tokenAAddress.toLowerCase() === tokenBAddress.toLowerCase()) {
        setModal({
          isOpen: true,
          title: 'Invalid Pair',
          message: 'Token A and Token B must be different addresses',
          type: 'error'
        })
        setLoading(false)
        return
      }

      const hash = await walletClient.writeContract({
        account,
        address: factoryAddress,
        abi: FACTORY_ABI,
        functionName: 'createPair',
        args: [tokenAAddress, tokenBAddress],
      })

      setModal({
        isOpen: true,
        title: 'Transaction Sent',
        message: 'Pool creation transaction has been submitted successfully.',
        type: 'success',
        details: {
          'Transaction Hash': hash,
          'Token A': tokenAAddress,
          'Token B': tokenBAddress,
        }
      })
      
      setTimeout(loadPools, 5000)
    } catch (error) {
      console.error('Error creating pool:', error)
      
      // Extract error details
      let errorMessage = error.message || 'Unknown error occurred'
      let errorDetails = {
        'Error': errorMessage,
        'Factory Address': factoryAddress,
        'Token A': tokenAAddress,
        'Token B': tokenBAddress,
      }

      // Add contract call details if available
      if (error.cause) {
        errorDetails['Contract Call'] = JSON.stringify(error.cause, null, 2)
      }

      setModal({
        isOpen: true,
        title: 'Failed to Create Pool',
        message: `The contract function "createPair" reverted with the following reason: ${errorMessage}`,
        type: 'error',
        details: errorDetails
      })
    } finally {
      setLoading(false)
    }
  }

  const addLiquidity = async (e) => {
    e.preventDefault()
    if (!routerAddress || !tokenAAddress || !tokenBAddress) {
      setModal({
        isOpen: true,
        title: 'Missing Information',
        message: 'Please set all contract addresses (Router, Token A, Token B)',
        type: 'warning'
      })
      return
    }

    const amountA = addAmountA?.trim() ?? ''
    const amountB = addAmountB?.trim() ?? ''
    if (!amountA || !amountB || Number(amountA) <= 0 || Number(amountB) <= 0) {
      setModal({
        isOpen: true,
        title: 'Invalid Amounts',
        message: 'Please enter valid amounts for both Token A and Token B.',
        type: 'warning'
      })
      return
    }

    setLoading(true)
    try {
      const currentNetwork = getNetwork(chainId || POLKADOT_HUB_TESTNET.id)
      const walletClient = createWalletClient({
        chain: currentNetwork,
        transport: custom(window.ethereum),
      })

      const publicClient = createPublicClient({
        chain: currentNetwork,
        transport: http(),
      })

      // Approve tokens
      await walletClient.writeContract({
        account,
        address: tokenAAddress,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [routerAddress, parseEther(amountA)],
      })

      await walletClient.writeContract({
        account,
        address: tokenBAddress,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [routerAddress, parseEther(amountB)],
      })

      // Add liquidity
      const deadlineSec = Math.floor(Date.now() / 1000) + deadline * 60
      const hash = await walletClient.writeContract({
        account,
        address: routerAddress,
        abi: ROUTER_ABI,
        functionName: 'addLiquidity',
        args: [
          tokenAAddress,
          tokenBAddress,
          parseEther(amountA),
          parseEther(amountB),
          0n,
          0n,
          account,
          BigInt(deadlineSec),
        ],
      })

      setModal({
        isOpen: true,
        title: 'Transaction Sent',
        message: 'Liquidity addition transaction has been submitted successfully.',
        type: 'success',
        details: { 'Transaction Hash': hash }
      })
      setTimeout(() => { loadPools(); setBalanceRefresh((r) => r + 1) }, 5000)
    } catch (error) {
      console.error('Error adding liquidity:', error)
      setModal({
        isOpen: true,
        title: 'Failed to Add Liquidity',
        message: error.message || 'An error occurred while adding liquidity',
        type: 'error',
        details: { 'Error': error.message, 'Token A': tokenAAddress, 'Token B': tokenBAddress }
      })
    } finally {
      setLoading(false)
    }
  }

  const removeLiquidity = async (e) => {
    e.preventDefault()
    if (!routerAddress || !tokenAAddress || !tokenBAddress) {
      alert('Please set contract addresses')
      return
    }

    const liquidity = liquidityAmount?.toString().trim() ?? ''
    if (!liquidity || Number(liquidity) <= 0) {
      setModal({
        isOpen: true,
        title: 'Invalid Amount',
        message: 'Please enter a valid LP token amount.',
        type: 'warning'
      })
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const currentNetwork = getNetwork(chainId || POLKADOT_HUB_TESTNET.id)
      const walletClient = createWalletClient({
        chain: currentNetwork,
        transport: custom(window.ethereum),
      })

      const publicClient = createPublicClient({
        chain: currentNetwork,
        transport: http(),
      })

      // Get pair address
      const pairAddress = await publicClient.readContract({
        address: factoryAddress,
        abi: FACTORY_ABI,
        functionName: 'getPair',
        args: [tokenAAddress, tokenBAddress],
      })

      if (pairAddress === '0x0000000000000000000000000000000000000000') {
        setModal({
          isOpen: true,
          title: 'Pair Not Found',
          message: 'No liquidity pool exists for these tokens. Please create a pool first.',
          type: 'warning'
        })
        setLoading(false)
        return
      }

      // Approve LP tokens
      await walletClient.writeContract({
        account,
        address: pairAddress,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [routerAddress, parseEther(liquidity)],
      })

      // Remove liquidity
      const deadlineSec = Math.floor(Date.now() / 1000) + deadline * 60
      const hash = await walletClient.writeContract({
        account,
        address: routerAddress,
        abi: ROUTER_ABI,
        functionName: 'removeLiquidity',
        args: [
          tokenAAddress,
          tokenBAddress,
          parseEther(liquidity),
          0n,
          0n,
          account,
          BigInt(deadlineSec),
        ],
      })

      setModal({
        isOpen: true,
        title: 'Transaction Sent',
        message: 'Liquidity removal transaction has been submitted successfully.',
        type: 'success',
        details: { 'Transaction Hash': hash }
      })
      setTimeout(() => { loadPools(); setBalanceRefresh((r) => r + 1) }, 5000)
    } catch (error) {
      console.error('Error removing liquidity:', error)
      setModal({
        isOpen: true,
        title: 'Failed to Remove Liquidity',
        message: error.message || 'An error occurred while removing liquidity',
        type: 'error',
        details: { 'Error': error.message }
      })
    } finally {
      setLoading(false)
    }
  }

  const swapTokens = async (e) => {
    e.preventDefault()
    if (!routerAddress) {
      setModal({
        isOpen: true,
        title: 'Missing Information',
        message: 'Please set the router contract address',
        type: 'warning'
      })
      return
    }

    const amountIn = swapAmountIn?.trim() ?? ''
    const tokenInAddress = swapTokenIn?.trim() ?? ''
    const tokenOutAddress = swapTokenOut?.trim() ?? ''
    if (!amountIn || Number(amountIn) <= 0) {
      setModal({
        isOpen: true,
        title: 'Invalid Amount',
        message: 'Please enter a valid amount to swap.',
        type: 'warning'
      })
      return
    }
    if (!tokenInAddress?.startsWith('0x') || !tokenOutAddress?.startsWith('0x')) {
      setModal({
        isOpen: true,
        title: 'Invalid Tokens',
        message: 'Please enter valid token addresses (0x...) for both Token In and Token Out.',
        type: 'warning'
      })
      return
    }

    setLoading(true)
    try {
      const currentNetwork = getNetwork(chainId || POLKADOT_HUB_TESTNET.id)
      const walletClient = createWalletClient({
        chain: currentNetwork,
        transport: custom(window.ethereum),
      })

      const publicClient = createPublicClient({
        chain: currentNetwork,
        transport: http(),
      })

      const path = [tokenInAddress, tokenOutAddress]
      const amounts = await publicClient.readContract({
        address: routerAddress,
        abi: ROUTER_ABI,
        functionName: 'getAmountsOut',
        args: [parseEther(amountIn), path],
      })
      const minAmountOut = calculateMinOutput(amounts[1], slippageTolerance)
      const deadlineSec = Math.floor(Date.now() / 1000) + deadline * 60

      // Approve token
      await walletClient.writeContract({
        account,
        address: tokenInAddress,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [routerAddress, parseEther(amountIn)],
      })

      // Perform swap
      const hash = await walletClient.writeContract({
        account,
        address: routerAddress,
        abi: ROUTER_ABI,
        functionName: 'swapExactTokensForTokens',
        args: [
          parseEther(amountIn),
          minAmountOut,
          path,
          account,
          BigInt(deadlineSec),
        ],
      })

      setModal({
        isOpen: true,
        title: 'Transaction Sent',
        message: 'Token swap transaction has been submitted successfully.',
        type: 'success',
        details: {
          'Transaction Hash': hash,
          'Expected Output': `${formatEther(amounts[1])} tokens`
        }
      })
      setTimeout(loadPools, 5000)
    } catch (error) {
      console.error('Error swapping tokens:', error)
      setModal({
        isOpen: true,
        title: 'Failed to Swap Tokens',
        message: error.message || 'An error occurred while swapping tokens',
        type: 'error',
        details: { 'Error': error.message }
      })
    } finally {
      setLoading(false)
    }
  }

  const faucetTokens = async () => {
    setModal({
      isOpen: true,
      title: 'Get Test Tokens',
      message: 'Please use the Polkadot Faucet to get PAS tokens for gas fees.',
      type: 'info',
      details: {
        'Faucet URL': 'https://faucet.polkadot.io/',
        'Network': 'Polkadot Hub TestNet'
      }
    })
  }

  return (
    <div className="app-container">
      <Header
        account={account}
        setAccount={setAccount}
        chainId={chainId}
        setChainId={setChainId}
      />

      {/* Hero Section with geometric gradient */}
      <div className="hero-section hero-gradient-bg">
        <div className="hero-content">
          <h1 className="hero-title">
            Cafè DEX
          </h1>
          <p className="hero-subtitle">
            Trade tokens instantly on Polkadot Hub TestNet. Create pools, add liquidity, and swap with ease.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center', flexWrap: 'wrap', marginTop: 'var(--space-6)' }}>
            <button
              type="button"
              className="pill-tag pill-tag-button"
              onClick={() => document.getElementById('features-grid')?.scrollIntoView({ behavior: 'smooth' })}
            >
              DeFi
            </button>
            <button
              type="button"
              className="pill-tag pill-tag-button"
              onClick={() => document.getElementById('create-pool')?.scrollIntoView({ behavior: 'smooth' })}
            >
              AMM
            </button>
            <button
              type="button"
              className="pill-tag pill-tag-button"
              onClick={() => document.getElementById('add-liquidity')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Liquidity Pools
            </button>
            <button
              type="button"
              className="pill-tag pill-tag-button"
              onClick={() => (account ? document.getElementById('faucet')?.scrollIntoView({ behavior: 'smooth' }) : window.open('https://faucet.polkadot.io/', '_blank'))}
            >
              Polkadot
            </button>
          </div>
        </div>
      </div>

      {/* Contract Addresses Section - Attached to Cafè DEX card, full-width */}
      {account && (
        <div className="contract-addresses-section">
          <div className="contract-addresses-content">
            <h2 className="feature-card-title" style={{ paddingLeft: 'var(--space-10)' }}>Contract Addresses</h2>
            <div className="contract-addresses-grid">
              {[
                { label: 'Factory Address', value: factoryAddress, set: setFactoryAddress, id: 'factory' },
                { label: 'Router Address', value: routerAddress, set: setRouterAddress, id: 'router' },
                { label: 'Token A Address', value: tokenAAddress, set: setTokenAAddress, id: 'tokenA' },
                { label: 'Token B Address', value: tokenBAddress, set: setTokenBAddress, id: 'tokenB' },
              ].map(({ label, value, set, id }) => (
                <div key={id} className="address-input-group">
                  <label className="address-label">{label}</label>
                  <div className="address-box-wrap">
                    <input
                      type="text"
                      className="address-box"
                      value={value}
                      onChange={(e) => set(e.target.value)}
                      placeholder="0x..."
                    />
                    <button type="button" className="address-copy-btn" onClick={() => copyAddress(value, id)} title="Copy">
                      {copiedId === id ? '✓' : '📋'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {account && (
        <div className="settings-section">
          <span className="settings-label">SLIPPAGE:</span>
          <div className="settings-buttons">
            {SLIPPAGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`settings-btn ${slippageTolerance === opt.value ? 'active' : ''}`}
                onClick={() => setSlippageTolerance(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <span className="settings-label">DEADLINE:</span>
          <div className="settings-buttons">
            {DEADLINE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`settings-btn ${deadline === opt.value ? 'active' : ''}`}
                onClick={() => setDeadline(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {slippageTolerance >= 3 && (
            <p className="slippage-warning" role="alert">
              High slippage ({slippageTolerance}%) may result in unfavorable trades.
            </p>
          )}
        </div>
      )}

      <div className="main-content">
        {!account ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔗</div>
            <h2 className="headline-a16z" style={{ marginBottom: 'var(--space-4)' }}>
              Connect Your Wallet
            </h2>
            <p className="empty-state-text" style={{ marginBottom: 'var(--space-6)' }}>
              Connect your MetaMask wallet to start using the DEX
            </p>
            <Button onClick={connectWallet} variant="primary" size="large">
              Connect Wallet
            </Button>
          </div>
        ) : (
          <>
            {/* Features Grid - Full-width background like a16z, no negative space */}
            <div className="features-grid" id="features-grid">
              <div className="features-grid-content">
                <div className="feature-card" id="create-pool">
                <h2 className="feature-card-title">Create Pool</h2>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>
                  Create a new liquidity pool for two tokens
                </p>
                <Button
                  onClick={createPool}
                  disabled={loading || !factoryAddress || !tokenAAddress || !tokenBAddress}
                  loading={loading}
                >
                  {loading ? 'Creating...' : 'Create Pool'}
                </Button>
              </div>

              <div className="feature-card" id="add-liquidity">
                <h2 className="feature-card-title">Add Liquidity</h2>
                {(tokenABalance > 0n || tokenBBalance > 0n) && (
                  <p className="balance-row">
                    Balance: {formatEther(tokenABalance)} TKA · {formatEther(tokenBBalance)} TKB
                  </p>
                )}
                <form onSubmit={addLiquidity} className="feature-form">
                  <Input
                    name="amountA"
                    type="number"
                    step="0.000001"
                    placeholder="Amount Token A"
                    label="Token A Amount"
                    value={addAmountA}
                    onChange={(e) => setAddAmountA(e.target.value)}
                    required
                    rightElement={tokenABalance > 0n ? <button type="button" className="input-max-btn" onClick={() => setAddAmountA(formatEther(tokenABalance))}>Max</button> : null}
                  />
                  <Input
                    name="amountB"
                    type="number"
                    step="0.000001"
                    placeholder="Amount Token B"
                    label="Token B Amount"
                    value={addAmountB}
                    onChange={(e) => setAddAmountB(e.target.value)}
                    required
                    rightElement={tokenBBalance > 0n ? <button type="button" className="input-max-btn" onClick={() => setAddAmountB(formatEther(tokenBBalance))}>Max</button> : null}
                  />
                  {suggestedB != null && (
                    <div className="suggested-row">
                      <span>Suggested Token B: {formatEther(suggestedB)}</span>
                      <button type="button" className="percent-btn" onClick={() => setAddAmountB(formatEther(suggestedB))}>
                        Use suggested
                      </button>
                    </div>
                  )}
                  {estimatedLp != null && (
                    <p className="estimated-lp">You will receive approximately {formatEther(estimatedLp)} LP tokens</p>
                  )}
                  <Button
                    type="submit"
                    disabled={loading || !routerAddress || !tokenAAddress || !tokenBAddress}
                    loading={loading}
                  >
                    {loading ? 'Adding...' : 'Add Liquidity'}
                  </Button>
                </form>
              </div>

              <div className="feature-card">
                <h2 className="feature-card-title">Remove Liquidity</h2>
                {lpBalance > 0n && (
                  <p className="balance-row">
                    LP Balance: {formatEther(lpBalance)}
                  </p>
                )}
                <form onSubmit={removeLiquidity} className="feature-form">
                  <Input
                    name="liquidity"
                    type="number"
                    step="0.000001"
                    placeholder="LP Token Amount"
                    label="LP Token Amount"
                    value={liquidityAmount}
                    onChange={(e) => setLiquidityAmount(e.target.value)}
                    required
                  />
                  {lpBalance > 0n && (
                    <div className="percent-buttons">
                      {[25, 50, 75, 100].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          className="percent-btn"
                          onClick={() => setLiquidityAmount(formatEther((lpBalance * BigInt(pct)) / 100n))}
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  )}
                  <Button
                    type="submit"
                    disabled={loading || !routerAddress || !tokenAAddress || !tokenBAddress}
                    loading={loading}
                  >
                    {loading ? 'Removing...' : 'Remove Liquidity'}
                  </Button>
                </form>
              </div>

              <div className="feature-card">
                <h2 className="feature-card-title">Swap Tokens</h2>
                <form onSubmit={swapTokens} className="feature-form">
                  <Input
                    name="amountIn"
                    type="number"
                    step="0.000001"
                    placeholder="Amount In"
                    label="Amount In"
                    value={swapAmountIn}
                    onChange={(e) => setSwapAmountIn(e.target.value)}
                    required
                    rightElement={(swapTokenIn === tokenAAddress && tokenABalance > 0n) || (swapTokenIn === tokenBAddress && tokenBBalance > 0n) ? (
                      <button type="button" className="input-max-btn" onClick={() => setSwapAmountIn(formatEther(swapTokenIn === tokenAAddress ? tokenABalance : tokenBBalance))}>Max</button>
                    ) : null}
                  />
                  <Input
                    name="tokenIn"
                    type="text"
                    placeholder="Token In Address"
                    label="Token In Address"
                    value={swapTokenIn}
                    onChange={(e) => setSwapTokenIn(e.target.value)}
                    required
                  />
                  <Input
                    name="tokenOut"
                    type="text"
                    placeholder="Token Out Address"
                    label="Token Out Address"
                    value={swapTokenOut}
                    onChange={(e) => setSwapTokenOut(e.target.value)}
                    required
                  />
                  {swapQuote.expectedOut != null && (
                    <div className="swap-quote">
                      <p>
                        You will receive ≈ {formatEther(swapQuote.expectedOut)}
                        {(swapTokenOut === tokenAAddress && TOKEN_A_USD_RATE > 0) || (swapTokenOut === tokenBAddress && TOKEN_B_USD_RATE > 0)
                          ? ` (~$${(Number(formatEther(swapQuote.expectedOut)) * (swapTokenOut === tokenAAddress ? TOKEN_A_USD_RATE : TOKEN_B_USD_RATE)).toFixed(2)})`
                          : ''}
                      </p>
                      {swapQuote.priceImpact != null && (
                        <p className={swapQuote.priceImpact >= 5 ? 'price-impact-high' : swapQuote.priceImpact >= 2 ? 'price-impact-med' : 'price-impact-low'}>
                          Price impact: {swapQuote.priceImpact.toFixed(2)}%
                        </p>
                      )}
                      <p className="min-received">Min. received ({slippageTolerance}% slippage): {formatEther(calculateMinOutput(swapQuote.expectedOut, slippageTolerance))}</p>
                    </div>
                  )}
                  <Button
                    type="submit"
                    disabled={loading || !routerAddress}
                    loading={loading}
                  >
                    {loading ? 'Swapping...' : 'Swap Tokens'}
                  </Button>
                </form>
              </div>

              <div className="feature-card" id="faucet">
                <h2 className="feature-card-title">Faucet</h2>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>
                  Get test tokens for gas fees
                </p>
                <Button
                  onClick={faucetTokens}
                  disabled={loading}
                >
                  Get Test Tokens
                </Button>
              </div>
              </div>
            </div>

            {/* Pools Section - Full-width background like a16z */}
            <div className="pools-section">
              <div className="pools-section-content">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', paddingBottom: 'var(--space-4)', borderBottom: '1px dashed var(--border-light)' }}>
                <h2 className="feature-card-title" style={{ margin: 0, padding: 0, border: 'none' }}>
                  All Pools ({pools.length})
                </h2>
                <Button onClick={loadPools} variant="secondary" size="small">
                  Refresh
                </Button>
                </div>
              
                {pools.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">💧</div>
                  <p className="empty-state-text">No pools found. Create a pool to get started.</p>
                </div>
              ) : (
                <div className="pools-grid">
                  {pools.map((pool, index) => {
                    const r0 = pool.reserve0 ? Number(pool.reserve0) : 0
                    const r1 = pool.reserve1 ? Number(pool.reserve1) : 0
                    const price0In1 = r1 > 0 ? r1 / r0 : 0
                    const price1In0 = r0 > 0 ? r0 / r1 : 0
                    return (
                    <div key={index} className="pool-card">
                      <div className="pool-header">
                        <div className="pool-tokens">
                          {pool.token0.symbol} / {pool.token1.symbol}
                        </div>
                      </div>
                      <div className="pool-price">
                        1 {pool.token0.symbol} = {price0In1.toFixed(6)} {pool.token1.symbol}
                      </div>
                      <div className="pool-address">
                        <span>{pool.address}</span>
                        <button type="button" className="pool-copy-btn" onClick={() => copyAddress(pool.address, `pool-${index}`)} title="Copy address">
                          {copiedId === `pool-${index}` ? '✓' : '📋'}
                        </button>
                      </div>
                      <div className="pool-reserves">
                        <div className="reserve-item">
                          <span>{pool.token0.symbol} Reserve:</span>
                          <span className="reserve-amount">{formatEther(pool.reserve0)}</span>
                        </div>
                        <div className="reserve-item">
                          <span>{pool.token1.symbol} Reserve:</span>
                          <span className="reserve-amount">{formatEther(pool.reserve1)}</span>
                        </div>
                      </div>
                    </div>
                  )})}
                </div>
              )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal for copyable error messages */}
      <Modal
        isOpen={modal.isOpen}
        onClose={() => setModal({ ...modal, isOpen: false })}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        details={modal.details}
        explorerTxUrl={chainId ? (getNetwork(chainId).blockExplorers?.default?.url ?? '') : ''}
      />
    </div>
  )
}

export default App
