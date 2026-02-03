import './Button.css'

export default function Button({ 
  children, 
  onClick, 
  disabled = false, 
  loading = false,
  variant = 'primary',
  fullWidth = false,
  size = 'medium'
}) {
  const className = `button button-${variant} button-${size} ${fullWidth ? 'button-full-width' : ''} ${disabled || loading ? 'button-disabled' : ''}`
  
  return (
    <button
      className={className}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? (
        <>
          <span className="button-spinner"></span>
          <span>Processing...</span>
        </>
      ) : (
        children
      )}
    </button>
  )
}
