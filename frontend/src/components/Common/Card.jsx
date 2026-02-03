import './Card.css'

export default function Card({ children, className = '', padding = 'medium' }) {
  return (
    <div className={`card card-padding-${padding} ${className}`}>
      {children}
    </div>
  )
}
