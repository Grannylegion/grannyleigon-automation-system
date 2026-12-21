'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createDraft,approveDraft,prepareVendorHandoff}=require('../workflow/draft');
const input={name:'Example product',source:'https://example.com/demo?tracking=abc',observedClaim:'The listing shows a product feature.',limitation:'Not tested for durability.',checkedOn:'2026-12-01',commercialRelationship:'affiliate',testStatus:'not-personally-tested'};
test('draft cites supplied evidence and avoids invented personal testing',()=>{
  const d=createDraft(input);
  assert.equal(d.product.source,'https://example.com/demo');
  assert.match(d.script,/Ad — affiliate/);
  assert.match(d.script,/not personally tested/);
  assert.match(d.script,/Not tested for durability/);
  assert.equal(d.state,'draft');
});
test('invalid product record and non-HTTPS source are rejected',()=>{
  assert.throws(()=>createDraft({...input,source:'http://example.com'}));
  assert.throws(()=>createDraft({...input,limitation:''}));
  assert.throws(()=>createDraft({...input,checkedOn:'2026-02-30'}));
});
test('unapproved or unknown commercial relationship cannot be exported',()=>{
  assert.throws(()=>prepareVendorHandoff(createDraft(input)),/approval/);
  assert.throws(()=>approveDraft(createDraft({...input,commercialRelationship:'unknown'}),'Owner',true),/commercial relationship/);
  assert.throws(()=>approveDraft(createDraft(input),'Owner',false),/confirmation/);
});
test('explicit approval allows only draft-only vendor mapping',()=>{
  const a=approveDraft(createDraft(input),'Owner',true);
  const p=prepareVendorHandoff(a);
  assert.equal(p.mode,'VIDEO_DRAFT_ONLY');
  assert.equal(p.publishingEnabled,false);
  assert.equal(p.automaticDispatch,false);
  assert.equal(p.review.manualPublishRequired,true);
  assert.equal(p.heygen.script,a.script);
  assert.equal(p.canva.disclosure,a.disclosure);
  assert.equal(p.idempotencyKey,prepareVendorHandoff(a).idempotencyKey);
});
test('post-approval edits cause export to fail',()=>{
  const a=approveDraft(createDraft(input),'Owner',true);
  a.script+='Changed.';
  assert.throws(()=>prepareVendorHandoff(a),/approval/);
});
