import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'
import vueParser from 'vue-eslint-parser'

const browserGlobals = {
  window: 'readonly',
  document: 'readonly',
  fetch: 'readonly',
  HTMLElement: 'readonly',
  HTMLScriptElement: 'readonly',
  HTMLInputElement: 'readonly',
  File: 'readonly',
  FormData: 'readonly',
  URLSearchParams: 'readonly',
  Event: 'readonly',
  DragEvent: 'readonly',
}

export default tseslint.config(
  {
    ignores: ['dist', 'node_modules', '.wrangler', 'worker-configuration.d.ts'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  {
    files: ['src/**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.vue'],
        sourceType: 'module',
      },
      globals: browserGlobals,
    },
  },
  {
    files: ['src/**/*.ts'],
    languageOptions: {
      globals: browserGlobals,
    },
  },
  {
    rules: {
      'vue/multi-word-component-names': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
)
