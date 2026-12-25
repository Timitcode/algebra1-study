// ESLint reads this file to decide which problems to report.
// We list the rules we care about explicitly so you can see (and change) each one.

const browserGlobals = {
  window: 'readonly',
  document: 'readonly',
  localStorage: 'readonly',
  performance: 'readonly',
  requestAnimationFrame: 'readonly',
  cancelAnimationFrame: 'readonly',
  matchMedia: 'readonly',
  setInterval: 'readonly',
  clearInterval: 'readonly',
  setTimeout: 'readonly',
  clearTimeout: 'readonly',
  console: 'readonly',
  fetch: 'readonly',
  AbortSignal: 'readonly',
};
const nodeGlobals = { process: 'readonly', console: 'readonly', URL: 'readonly' };

export default [
  { ignores: ['prototype/**', 'dist/**', 'node_modules/**'] },
  {
    files: ['**/*.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: browserGlobals },
    rules: {
      // Using a name that was never declared or imported. This is the rule that
      // proves every module imports what it needs.
      'no-undef': 'error',
      // Declaring or importing something and never using it.
      'no-unused-vars': ['error', { args: 'none' }],
      'no-redeclare': 'error',
      'no-const-assign': 'error',
      'no-import-assign': 'error',
      'no-dupe-keys': 'error',
      'no-duplicate-case': 'error',
      'no-unreachable': 'error',
      'no-self-assign': 'error',
      'use-isnan': 'error',
      'valid-typeof': 'error',
    },
  },
  { files: ['scripts/**/*.js', 'tests/**/*.js'], languageOptions: { globals: nodeGlobals } },
];
