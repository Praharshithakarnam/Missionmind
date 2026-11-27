/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        space: {
          950: '#06090e',
          900: '#0b0f17',
          850: '#0f1724',
          800: '#141d2e',
          700: '#1c293e',
          600: '#283955',
          500: '#3a5078',
        },
        hud: {
          cyan: '#00e5ff',
          teal: '#00f5d4',
          amber: '#ffab00',
          red: '#ff3d71',
          rose: '#f43f5e',
          green: '#00e676',
          blue: '#2979ff',
          purple: '#a855f7'
        }
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Space Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif']
      },
      animation: {
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
      }
    },
  },
  plugins: [],
}
