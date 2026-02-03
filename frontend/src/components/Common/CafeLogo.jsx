import './CafeLogo.css'

export default function CafeLogo({ size = 40 }) {
  return (
    <div className="cafe-logo" style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="cafe-logo-svg"
      >
        {/* Italian espresso cup - delicate and piccolo - PancakeSwap style */}
        {/* Cup base/saucer - light beige like pancake */}
        <ellipse
          cx="50"
          cy="85"
          rx="25"
          ry="5"
          fill="#F5E6D3"
          stroke="#8B4513"
          strokeWidth="2.5"
        />
        
        {/* Cup body - Italian style piccolo cup */}
        <path
          d="M 35 45 Q 30 50 30 60 L 30 75 Q 30 80 35 80 L 65 80 Q 70 80 70 75 L 70 60 Q 70 50 65 45 Z"
          fill="#F5E6D3"
          stroke="#8B4513"
          strokeWidth="2.5"
        />
        
        {/* Cup handle - delicate Italian curve */}
        <path
          d="M 65 55 Q 75 55 78 60 Q 80 65 78 70 Q 75 75 70 75"
          fill="none"
          stroke="#8B4513"
          strokeWidth="3"
          strokeLinecap="round"
        />
        
        {/* Coffee/espresso inside - dark brown like PancakeSwap bunny */}
        <ellipse
          cx="50"
          cy="55"
          rx="15"
          ry="8"
          fill="#6B4423"
        />
        
        {/* Coffee crema/foam on top - lighter brown */}
        <ellipse
          cx="50"
          cy="48"
          rx="12"
          ry="4"
          fill="#D4A574"
        />
        
        {/* Steam wisps - delicate and subtle */}
        <path
          d="M 45 35 Q 42 30 40 25"
          stroke="#8B4513"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.5"
        />
        <path
          d="M 50 35 Q 50 30 50 25"
          stroke="#8B4513"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.5"
        />
        <path
          d="M 55 35 Q 58 30 60 25"
          stroke="#8B4513"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.5"
        />
      </svg>
    </div>
  )
}
