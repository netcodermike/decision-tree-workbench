import {test} from 'node:test';import assert from 'node:assert/strict';import * as c from '../src/core.js';
test('separates classes; rejects invalid features',()=>{const t=c.train(c.parse('1,1,a\n2,2,a\n8,8,b\n9,9,b'));assert.equal(c.predict(t,[1,2]),'a');assert.equal(c.predict(t,[9,8]),'b');assert.throws(()=>c.train([{x:[NaN,1],label:'x'}]));assert.throws(()=>c.parse('bad'))});

test('large finite and adjacent values still split cleanly', () => {
  for (const [lower,upper] of [[1e308,1.6e308],[1 + Number.EPSILON,1 + 2 * Number.EPSILON]]) {
    const tree=c.train([{x:[lower,0],label:'a'},{x:[upper,0],label:'b'}]);
    assert.equal(c.predict(tree,[lower,0]),'a');
    assert.equal(c.predict(tree,[upper,0]),'b');
  }
});

test('path explanation uses the same exact branch rule as classification', () => {
  const tree=c.train(c.parse('-10,2,low\n10,2,high'));
  const result=c.explain(tree,[0,2]);
  assert.deepEqual(result,{label:'low',count:1,steps:[{feature:0,threshold:0,value:0,direction:'left'}]});
  assert.throws(()=>c.explain(tree,[NaN,2]),RangeError);
  assert.throws(()=>c.parse('1,2,  '),RangeError);
  assert.throws(()=>c.parse('Infinity,2,high'),RangeError);
});
