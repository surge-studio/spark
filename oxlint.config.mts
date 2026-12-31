import { defineConfig } from 'oxlint';
import antiSlop from 'ultracite/oxlint/anti-slop';

export default defineConfig({
  extends: [antiSlop],
  ignorePatterns: ['.pnpm-store/**', '**/public/r/**', 'qa-artifacts/**'],
  categories: {
    correctness: 'error',
    suspicious: 'error',
    perf: 'warn',
    style: 'warn',
  },
  rules: {
    'func-style': 'off',
    'id-length': 'off',
    'max-lines-per-function': 'off',
    'max-statements': 'off',
    'no-magic-numbers': 'off',
    'no-ternary': 'off',
    'no-underscore-dangle': 'off',
    'one-var': 'off',
    'prefer-destructuring': 'off',
    'sort-imports': 'off',
    'sort-keys': 'off',
    'unicorn/no-await-expression-member': 'off',
    'unicorn/no-null': 'off',
  },
});
