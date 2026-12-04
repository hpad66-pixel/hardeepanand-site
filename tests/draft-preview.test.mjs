import test from 'node:test';
import assert from 'node:assert/strict';
import { isVisible, isDraftPreviewBranch } from '../src/lib/content.js';

test('Only a draft/<name> branch counts as a draft preview', () => {
  for (const name of ['draft/layer-zero', 'draft/field-notes-seven-operating-truths']) assert.ok(isDraftPreviewBranch(name));
  for (const name of ['main', 'fix/figure-quality', 'draft', 'draft/', 'drafts/x', 'codex/draft/x', 'main/draft/x', '', undefined]) assert.ok(!isDraftPreviewBranch(name), String(name));
});

test('Production ships only PUBLISHED; a draft preview shows drafts but never archived work', () => {
  assert.ok(isVisible('PUBLISHED', true, false));
  assert.ok(!isVisible('DRAFT', true, false));
  assert.ok(!isVisible('APPROVED', true, false));
  assert.ok(isVisible('DRAFT', true, true));
  assert.ok(!isVisible('ARCHIVED', true, true));
});
