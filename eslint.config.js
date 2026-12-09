import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

// Architecture boundaries enforced as lint rules (formerly prose rules in AGENTS.md and docs).
const forbiddenEverywhere = [
  { name: 'y-websocket', message: 'Yjs syncs through Runtime State; no collab server (ADR 0002).' },
  { name: 'y-webrtc', message: 'Yjs syncs through Runtime State; no collab server (ADR 0002).' },
];
const forbiddenPatterns = [
  { group: ['**/cats-company', '**/cats-company/**'], message: 'cats-company is a reference, never a dependency.' },
];
const noYjs = { name: 'yjs', message: 'Agent-facing code reads plain JSON only; Yjs blobs are human convergence substrate.' };
const noJevInPage = { name: '@artifact-ax/jev', message: 'JEV (and its API key) is agent-side only; the page must never hold it.' };

export default tseslint.config(
  { ignores: ['**/dist/**', '**/node_modules/**', '**/coverage/**', 'apps/demo-spa/dist/**'] },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'off',
      'no-restricted-imports': ['error', { paths: forbiddenEverywhere, patterns: forbiddenPatterns }],
      // Runtime State is the only shared storage; localStorage is reserved for the private view recipe (board.ts).
      'no-restricted-globals': ['error', { name: 'localStorage', message: 'Shared state lives in Runtime State documents.' }],
      'no-restricted-properties': ['error',
        { object: 'globalThis', property: 'localStorage', message: 'Shared state lives in Runtime State documents.' },
        { object: 'window', property: 'localStorage', message: 'Shared state lives in Runtime State documents.' },
      ],
    },
  },
  {
    files: [
      'packages/contract/src/**', 'packages/runtime-client/src/**', 'packages/ui-document/src/**',
      'packages/jev/src/**', 'packages/lesson-report/src/**',
      'packages/collab/src/agent-loop.ts', 'packages/collab/src/journal.ts',
      'packages/collab/src/mirror.ts', 'packages/collab/src/presence.ts',
    ],
    rules: {
      'no-restricted-imports': ['error', { paths: [...forbiddenEverywhere, noYjs], patterns: forbiddenPatterns }],
    },
  },
  {
    files: ['apps/demo-spa/src/**'],
    rules: {
      'no-restricted-imports': ['error', { paths: [...forbiddenEverywhere, noJevInPage], patterns: forbiddenPatterns }],
    },
  },
  {
    files: ['apps/demo-spa/src/board.ts'],
    rules: { 'no-restricted-properties': 'off', 'no-restricted-globals': 'off' },
  },
);
