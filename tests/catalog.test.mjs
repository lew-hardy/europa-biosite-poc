import test from 'node:test';
import assert from 'node:assert/strict';
import {search,getProduct,catalogue} from '../lib/catalog.ts';
test('SKU lookup groups variants',()=>{const r=search('alpha','BIO-1000-1','','',1);assert.equal(r.total,1);assert.equal(r.items[0].variants.length,2);});
test('subsidiary offers are isolated',()=>{assert.equal(getProduct('alpha','anti-cd3-antibody').variants[0].offers.beta,undefined);assert.notEqual(getProduct('alpha','anti-cd3-antibody').variants[0].offers.alpha.price,getProduct('beta','anti-cd3-antibody').variants[0].offers.beta.price);assert.equal(getProduct('beta','anti-cd8-antibody'),undefined);});
test('facets and pagination',()=>{assert.equal(search('alpha','','Antibodies','Rabbit',1).total,2);const a=search('alpha','','','',1),b=search('alpha','','','',2);assert.equal(a.items.length,4);assert.ok(b.items.every(p=>!a.items.some(x=>x.id===p.id)));});
test('empty results and invalid page',()=>{assert.equal(search('alpha','not-a-product','','',1).total,0);assert.equal(search('alpha','','','',NaN).page,1);assert.ok(catalogue('alpha').length>4);});
