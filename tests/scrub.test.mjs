import assert from 'node:assert/strict';
import test from 'node:test';

const { scrollProgress, follow, videoTime, sceneOpacity } = await import('../lib/scrub.js');

test('scrollProgress is clamped to [0, 1]', () => {
  assert.equal(scrollProgress(0, 4000, 1000), 0);
  assert.equal(scrollProgress(-3000, 4000, 1000), 1);
  assert.equal(scrollProgress(-9999, 4000, 1000), 1);
  assert.equal(scrollProgress(100, 4000, 1000), 0);
  assert.equal(scrollProgress(0, 800, 1000), 0);
  assert.equal(scrollProgress(-1500, 4000, 1000), 0.5);
});

test('videoTime maps progress to a safe time', () => {
  assert.ok(Math.abs(videoTime(1, 6.04) - 5.99) < 1e-9);
  assert.equal(videoTime(-1, 6), 0);
  assert.equal(videoTime(0.5, NaN), 0);
  assert.equal(videoTime(2, 6), videoTime(1, 6));
});

test('sceneOpacity fades scenes in and out', () => {
  assert.equal(sceneOpacity(0, 0, 0.3), 1);
  assert.equal(sceneOpacity(0.5, 0, 0.3), 0);
  assert.equal(sceneOpacity(0.5, 0.36, 0.64), 1);
  assert.equal(sceneOpacity(1, 0.7, 1.01), 1);
  assert.equal(sceneOpacity(0.35, 0.36, 0.64), 0);
  const mid = sceneOpacity(0.395, 0.36, 0.64);
  assert.ok(mid > 0 && mid < 1);
});

test('follow eases toward the target and snaps when close', () => {
  assert.ok(Math.abs(follow(0, 1) - 0.085) < 1e-9);
  assert.equal(follow(0.9999, 1), 1);
  assert.equal(follow(0.5, 0.5), 0.5);
});
