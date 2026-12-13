import config from '@tyalau/eslint-config/base'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  ...config,
  // Generated output and files synced from tyalau/.github
  globalIgnores(['out/', 'coverage/', '.claude/rules/', '.claude/skills/']),
  {
    // The job and the gallery print progress to the terminal
    files: ['src/main.ts', 'src/gallery.ts'],
    rules: { 'no-console': 'off' },
  },
])
