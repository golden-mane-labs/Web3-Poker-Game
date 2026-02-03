const theme = {
  colors: {
    primary: '#d4af37',
    primaryLight: '#f4d03f',
    primaryDark: '#aa8c2c',
    
    secondary: '#1a1a2e',
    secondaryLight: '#2d2d44',
    secondaryDark: '#0f0f1a',
    
    accent: '#e74c3c',
    accentGreen: '#27ae60',
    accentBlue: '#3498db',
    
    background: '#0a0a14',
    backgroundGradient: 'linear-gradient(135deg, #0a0a14 0%, #1a1a2e 50%, #0f0f1a 100%)',
    tableGreen: '#1a472a',
    tableFelt: '#0d5c2b',
    
    text: '#ffffff',
    textSecondary: '#b0b0b0',
    textMuted: '#6c6c6c',
    textGold: '#d4af37',
    
    cardRed: '#e74c3c',
    cardBlack: '#2c3e50',
    
    success: '#27ae60',
    warning: '#f39c12',
    danger: '#e74c3c',
    info: '#3498db',
    
    border: 'rgba(212, 175, 55, 0.3)',
    borderLight: 'rgba(212, 175, 55, 0.1)',
    shadow: 'rgba(0, 0, 0, 0.5)',
    overlay: 'rgba(10, 10, 20, 0.9)',
    glass: 'rgba(26, 26, 46, 0.8)',
  },
  
  fonts: {
    heading: "'Cinzel', serif",
    body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    mono: "'Monaco', 'Courier New', monospace",
  },
  
  fontSizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '2rem',
    '4xl': '2.5rem',
    '5xl': '3rem',
  },
  
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
    '3xl': '4rem',
  },
  
  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    round: '50%',
    pill: '9999px',
  },
  
  shadows: {
    sm: '0 2px 4px rgba(0, 0, 0, 0.3)',
    md: '0 4px 8px rgba(0, 0, 0, 0.4)',
    lg: '0 8px 16px rgba(0, 0, 0, 0.5)',
    xl: '0 12px 24px rgba(0, 0, 0, 0.6)',
    glow: '0 0 20px rgba(212, 175, 55, 0.3)',
    glowStrong: '0 0 40px rgba(212, 175, 55, 0.5)',
    inner: 'inset 0 2px 4px rgba(0, 0, 0, 0.3)',
  },
  
  transitions: {
    fast: '0.15s ease',
    normal: '0.3s ease',
    slow: '0.5s ease',
  },
  
  breakpoints: {
    xs: '480px',
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
  
  zIndex: {
    dropdown: 100,
    modal: 200,
    tooltip: 300,
    overlay: 400,
  },
};

export default theme;
