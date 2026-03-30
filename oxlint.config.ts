import { defineConfig } from 'oxlint'

export default defineConfig({
  ignorePatterns: ['node_modules', 'dist'],
  options: {
    typeAware: true,
  },
})
