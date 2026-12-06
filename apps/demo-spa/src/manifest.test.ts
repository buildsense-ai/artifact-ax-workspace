import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isRuntimeName, validateManifestV4 } from '@artifact-ax/contract';
import {
  AGENT_NOTES_SINK_ID,
  ANNOTATE_ASK_INTENT_ID,
  COLLAB_REVIEW_INTENT_ID,
  JUDGE_VIEW_INTENT_ID,
  REVIEW_SELECTION_INTENT_ID,
} from './contracts.js';

// The deployed manifest is the platform contract. These checks replace the
// prose rules "validate the manifest after changing it", "change ids only via
// a versioned bump in manifest + contracts together", and "never ship
// agent_participants until the platform parser accepts it".
const manifest = JSON.parse(
  readFileSync(new URL('../public/artifact-manifest.json', import.meta.url), 'utf8'),
) as Record<string, any>;

describe('deployed artifact-manifest.json', () => {
  it('passes validateManifestV4', () => {
    expect(validateManifestV4(manifest)).toMatchObject({ ok: true });
  });

  it('declares exactly the intent and sink ids the app code uses', () => {
    const intents = (manifest.task_intents as Array<{ id: string }>).map((i) => i.id).sort();
    expect(intents).toEqual([
      ANNOTATE_ASK_INTENT_ID, COLLAB_REVIEW_INTENT_ID, JUDGE_VIEW_INTENT_ID, REVIEW_SELECTION_INTENT_ID,
    ].sort());
    const sinks = (manifest.result_sinks as Array<{ id: string }>).map((s) => s.id);
    expect(sinks).toEqual([AGENT_NOTES_SINK_ID]);
  });

  it('contains no field the strict platform parser would reject', () => {
    expect(manifest.runtime).not.toHaveProperty('agent_participants');
    expect(manifest).not.toHaveProperty('agent_participants');
  });

  it('declares only valid read-write runtime namespaces', () => {
    for (const entry of manifest.runtime.state as Array<{ namespace: string; mode: string }>) {
      expect(isRuntimeName(entry.namespace), entry.namespace).toBe(true);
      expect(entry.mode).toBe('read-write');
    }
  });
});
