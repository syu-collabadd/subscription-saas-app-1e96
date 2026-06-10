/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dbe7ff',
          200: '#bfd5ff',
          300: '#93b8ff',
          400: '#6090ff',
          500: '#3b6bff',
          600: '#264df5',
          700: '#1f3ce0',
          800: '#1f33b5',
          900: '#1f308f',
          950: '#161e57',
        },
        ink: {
          50: '#f7f8fa',
          100: '#eef0f4',
          200: '#dde1e9',
          300: '#bcc3d1',
          400: '#8a93a6',
          500: '#5d6678',
          600: '#414a5b',
          700: '#2f3645',
          800: '#1f2533',
          900: '#131826',
          950: '#0a0d18',
        },
      },
      backgroundImage: {
        'mesh-light':
          'radial-gradient(at 20% 10%, rgba(59,107,255,0.18) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(124,58,237,0.18) 0px, transparent 50%), radial-gradient(at 0% 90%, rgba(6,182,212,0.15) 0px, transparent 50%), radial-gradient(at 90% 90%, rgba(59,107,255,0.10) 0px, transparent 50%)',
        'mesh-dark':
          'radial-gradient(at 20% 10%, rgba(59,107,255,0.30) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(124,58,237,0.25) 0px, transparent 50%), radial-gradient(at 0% 90%, rgba(6,182,212,0.20) 0px, transparent 50%), radial-gradient(at 90% 90%, rgba(59,107,255,0.18) 0px, transparent 50%)',
      },
    },
  },
  plugins: [],
};
