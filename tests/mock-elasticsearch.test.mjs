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

test('category, supplier and technical facets include counts', () => {
  const results = mockElasticsearchSearch('alpha', '', '', '', 1);
  assert.equal(results.hits.hits.length, 8);
  assert.ok(results.pagination.pages > 1);
  assert.ok(results.aggregations.categories.buckets.some((bucket) =>
    bucket.key === 'Antibodies' && bucket.doc_count > 0));
  assert.ok(results.aggregations.suppliers.buckets.some((bucket) =>
    bucket.key === 'Northstar Bio' && bucket.doc_count > 0));
});

test('multiple filters produce bounded searchable results', () => {
  const results = mockElasticsearchSearch('alpha', '', 'Antibodies', '', 1, {
    supplier: 'Northstar Bio', inStockOnly: true, sort: 'price-low',
  });
  assert.ok(results.hits.total.value > 1);
  assert.ok(results.hits.hits.length <= 8);
  assert.ok(results.hits.hits.every(hit => hit._source.supplier === 'Northstar Bio'));
});

test('storefront eligibility is respected', () => {
  assert.equal(mockElasticsearchSearch('beta', 'BIO-1003-1').hits.total.value, 0);
  assert.equal(mockElasticsearchSearch('alpha', 'BIO-1003-1').hits.total.value, 1);
});
