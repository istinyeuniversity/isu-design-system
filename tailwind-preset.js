import colors from './src/css/generated/preset-colors.js';
// tailwind-preset.js
export default {
  content: [
    "./src/**/*.{html,js,ts,vue,svelte}",
    "./index.html",
    "./**/*.html"
  ],
  theme: {
    extend: {
      colors,
      fontFamily: {
        heading: ['Space Grotesk', 'sans-serif'],
        sans: ['Poppins', 'sans-serif'],
        body: ['Poppins', 'sans-serif']
      },
      fontSize: {
        // ISU Typography Scale
        'isu-h1': ['3rem', { lineHeight: '1', fontWeight: '700' }],
        'isu-h2': ['2.25rem', { lineHeight: '1.1', fontWeight: '700' }],
        'isu-h3': ['1.875rem', { lineHeight: '1.2', fontWeight: '600' }],
        'isu-h4': ['1.5rem', { lineHeight: '1.3', fontWeight: '600' }],
        'isu-h5': ['1.25rem', { lineHeight: '1.4', fontWeight: '500' }],
        'isu-h6': ['1.125rem', { lineHeight: '1.4', fontWeight: '500' }],
        'isu-body': ['1rem', { lineHeight: '1.6' }],
        'isu-body-sm': ['0.875rem', { lineHeight: '1.6' }],
        'isu-body-lg': ['1.125rem', { lineHeight: '1.6' }]
      },
      spacing: {
        // ISU Spacing Scale
        'isu-section': '3rem',
        'isu-section-sm': '2rem',
        'isu-section-lg': '4rem'
      },
      borderRadius: {
        'isu': '0.5rem',
        'isu-lg': '0.75rem'
      },
      boxShadow: {
        'isu-sm': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'isu': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'isu-md': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        'isu-lg': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        'isu-xl': '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
      }
    }
  },
  darkMode: ['class', '[data-theme="dark"]'],
  plugins: []
};
