import test from 'node:test';
import assert from 'node:assert/strict';
import { mockElasticsearchSearch } from '../lib/mock-elasticsearch.ts';

test('search hits are Elasticsearch-shaped and grouped by product', () => {
  const results = mockElasticsearchSearch('alpha', 'BIO-1000-1');
  assert.equal(results.simulated, true);
  assert.equal(results.hits.total.value, 1);
  assert.equal(results.hits.total.relation, 'eq');
  assert.equal(results.hits.hits.length, 1);
  assert.equal(results.hits.hits[0]._id, 'anti-cd3-antibody');
  assert.equal(results.hits.hits[0]._score, 10);
  assert.deepEqual(results.hits.hits[0]._source.skus, ['BIO-1000-1', 'BIO-1000-2']);
});

test('facets return counts, and page hits are bounded', () => {
  const results = mockElasticsearchSearch('alpha', '', '', '', 1);
  assert.equal(results.hits.hits.length, 4);
  assert.ok(results.pagination.pages > 1);
  assert.ok(results.aggregations.categories.buckets.some(bucket =>
    bucket.key === 'Antibodies' && bucket.doc_count > 0));
});

test('storefront eligibility is respected', () => {
  assert.equal(mockElasticsearchSearch('beta', 'BIO-1003-1').hits.total.value, 0);
  assert.equal(mockElasticsearchSearch('alpha', 'BIO-1003-1').hits.total.value, 1);
});
