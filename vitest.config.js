import { defineConfig } from 'vitest/config';

// Separate from vite.config.js on purpose: that one sets `root: './src'`
// and registers Nunjucks/Tailwind plugins, which tests don't need.
export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.js'],
    restoreMocks: true
  }
});
