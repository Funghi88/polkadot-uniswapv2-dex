import { useEffect, useRef } from 'react'
import Button from './Button'
import './Modal.css'

export default function Modal({ isOpen, onClose, title, message, type = 'info', details = null, explorerTxUrl = '' }) {
  const modalRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      // Show brief feedback
      const button = event.target
      const originalText = button.textContent
      button.textContent = 'Copied!'
      setTimeout(() => {
        button.textContent = originalText
      }, 2000)
    }).catch(err => {
      console.error('Failed to copy:', err)
    })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()} ref={modalRef}>
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-content">
          <div className={`modal-message modal-${type}`}>
            {message}
          </div>
          
          {details && (
            <div className="modal-details">
              {Object.entries(details).map(([key, value]) => {
                const isTxHash = key === 'Transaction Hash' && typeof value === 'string' && value.startsWith('0x') && explorerTxUrl
                return (
                  <div key={key} className="modal-detail-item">
                    <span className="modal-detail-label">{key}:</span>
                    <div className="modal-detail-value">
                      {isTxHash ? (
                        <>
                          <code className="modal-code">{value}</code>
                          <a
                            className="modal-explorer-link"
                            href={`${explorerTxUrl.replace(/\/$/, '')}/tx/${value}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View on explorer
                          </a>
                          <button
                            className="modal-copy-btn"
                            onClick={() => copyToClipboard(value)}
                            title="Copy to clipboard"
                          >
                            📋
                          </button>
                        </>
                      ) : (
                        <>
                          <code className="modal-code">{String(value)}</code>
                          <button
                            className="modal-copy-btn"
                            onClick={() => copyToClipboard(String(value))}
                            title="Copy to clipboard"
                          >
                            📋
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
        
        <div className="modal-footer">
          <Button onClick={onClose} variant="primary" fullWidth>
            OK
          </Button>
        </div>
      </div>
    </div>
  )
}
