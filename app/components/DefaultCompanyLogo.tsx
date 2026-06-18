const DefaultCompanyLogo = () => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full h-full"
  >
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B82F6" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
    </defs>
    
    {/* Outer circle */}
    <circle cx="50" cy="50" r="48" fill="url(#grad)" />
    
    {/* Building structure */}
    <rect x="30" y="50" width="40" height="25" rx="2" fill="white" opacity="0.9" />
    
    {/* Windows */}
    <rect x="35" y="55" width="6" height="6" fill="#3B82F6" />
    <rect x="47" y="55" width="6" height="6" fill="#3B82F6" />
    <rect x="59" y="55" width="6" height="6" fill="#3B82F6" />
    
    {/* Door */}
    <rect x="45" y="65" width="10" height="10" rx="1" fill="#1E3A8A" />
    
    {/* Chimney */}
    <rect x="58" y="35" width="6" height="12" fill="#9CA3AF" />
    
    {/* Roof */}
    <polygon points="25,52 50,30 75,52" fill="#FCD34D" />
    
    {/* Inner circle accent */}
    <circle cx="50" cy="50" r="44" stroke="white" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
  </svg>
);
export default DefaultCompanyLogo;