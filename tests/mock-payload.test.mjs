import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectionResponse,
  getMockHomepage,
  getMockCategoryPage,
} from '../lib/mock-payload.ts';

test('each storefront has independent homepage editorial content', () => {
  const alpha = getMockHomepage('alpha');
  const beta = getMockHomepage('beta');
  assert.equal(alpha.slug, 'home');
  assert.equal(beta.slug, 'home');
  assert.notEqual(alpha.hero.title, beta.hero.title);
  assert.ok(alpha.sections.length > 0);
});

test('category content is storefront-specific and optional', () => {
  const alpha = getMockCategoryPage('alpha', 'Antibodies');
  const beta = getMockCategoryPage('beta', 'Antibodies');
  assert.equal(alpha?.slug, 'antibodies');
  assert.notEqual(alpha?.title, beta?.title);
  assert.equal(getMockCategoryPage('alpha', 'Nonexistent'), undefined);
});

test('CMS-like collection response includes docs and pagination metadata', () => {
  const response = collectionResponse([getMockHomepage('alpha')]);
  assert.equal(response.totalDocs, 1);
  assert.equal(response.docs[0].id, 'home-alpha');
  assert.equal(response.hasNextPage, false);
  assert.equal(response.pagingCounter, 1);
  assert.equal(response.prevPage, null);
  assert.equal(response.nextPage, null);
  assert.equal(response.totalPages, 1);
  assert.match(response.docs[0].createdAt, /^2026-\d\d-\d\dT/);
  assert.match(response.docs[0].updatedAt, /^2026-\d\d-\d\dT/);
});

test('empty Payload-like collection retains the pagination envelope', () => {
  const result = collectionResponse([]);
  assert.deepEqual(result.docs, []);
  assert.equal(result.totalDocs, 0);
  assert.equal(result.hasNextPage, false);
  assert.equal(result.nextPage, null);
});
