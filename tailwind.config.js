/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: { extend: {
    colors: { navy:'#0B1020', deep:'#080B14', electric:'#4F7CFF', violet2:'#8B5CF6', cyan2:'#22D3EE', mist:'#F8FAFC' },
    fontFamily: { sans:['Inter','system-ui','sans-serif'], display:['"Plus Jakarta Sans"','Inter','sans-serif'], grotesk:['"Space Grotesk"','sans-serif'], outfit:['Outfit','Inter','sans-serif'] },
    boxShadow: { glow:'0 0 40px rgba(79,124,255,.25)', soft:'0 20px 50px rgba(0,0,0,.35)' }
  }},
  plugins: []
}
