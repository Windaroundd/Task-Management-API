import eslint from '@eslint/js'
import tseslint from 'typescript-eslint'
import eslintConfigPrettier from 'eslint-config-prettier'

export default tseslint.config(
  // Base recommended rules
  eslint.configs.recommended,

  // TypeScript rules
  ...tseslint.configs.recommended,

  // Disable rules that conflict with Prettier
  eslintConfigPrettier,

  // Project-specific config
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Allow unused vars prefixed with _
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],

      // Allow explicit `any` in specific cases (e.g. Drizzle orderBy callbacks)
      '@typescript-eslint/no-explicit-any': 'warn',

      // Enforce consistent return types on exported functions
      '@typescript-eslint/explicit-function-return-type': 'off',

      // Allow empty interfaces for extending
      '@typescript-eslint/no-empty-interface': 'off',

      // No console in production code (use logger instead)
      'no-console': 'warn',
    },
  },

  // Ignore patterns
  {
    ignores: ['dist/**', 'node_modules/**', 'drizzle/**', '*.config.*'],
  },
)
