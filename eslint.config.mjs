import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts'],
    rules: {
      'no-console': 'warn',
      '@typescript-eslint/no-unused-vars': 'error',
    },
  },
  {
    ignores: [
      'node_modules/',
      'coverage/',
      'dist/',
      'playwright-report/',
      'playwright-report-diagnostics/',
      'test-results/',
      'test-results-diagnostics/',
      'report/',
      'scripts/',
    ],
  },
);
