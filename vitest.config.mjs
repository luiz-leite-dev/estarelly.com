import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/**/*.test.{js,ts}'],
    testTimeout: 180_000,
    fileParallelism: false,
  },
})
