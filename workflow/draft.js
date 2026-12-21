'use strict';
const {createHash,randomUUID} = require('node:crypto');

function text(value, label, max=600) {
  if (typeof value !== 'string' || !value.trim() || value.length > max ||
      /[\x00-\x1f\x7f]/.test(value)) throw new Error('Invalid '+label);
  return value.trim();
}
function sourceUrl(value) {
  const parsed = new URL(text(value,'source URL',1000));
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password)
    throw new Error('Source must be a public HTTPS URL without credentials');
  // Store only source origin and path: query strings can contain tracking IDs or secrets.
  parsed.search=''; parsed.hash='';
  return parsed.toString();
}
function normaliseProduct(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Product record required');
  const product={
    name:text(input.name,'product name',100),
    source:sourceUrl(input.source),
    observedClaim:text(input.observedClaim,'evidence-backed observation'),
    limitation:text(input.limitation,'limitation'),
    checkedOn:text(input.checkedOn,'evidence date',10),
    commercialRelationship:input.commercialRelationship,
    testStatus:input.testStatus
  };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(product.checkedOn) ||
      !Number.isFinite(Date.parse(product.checkedOn)) ||
      new Date(product.checkedOn+'T00:00:00Z').toISOString().slice(0,10)!==product.checkedOn ||
      product.checkedOn > new Date().toISOString().slice(0,10)) throw new Error('Evidence date must be a valid date no later than today');
  if (!['none','affiliate','gifted','paid','unknown'].includes(product.commercialRelationship)) throw new Error('Commercial relationship required');
  if (!['not-personally-tested','personally-tested'].includes(product.testStatus)) throw new Error('Test status required');
  return product;
}
function digest(draft) {
  // Recompute from exact ordered JSON bytes. Changes after approval invalidate it.
  const {approval,...body}=draft;
  return createHash('sha256').update(JSON.stringify(body)).digest('hex');
}
function createDraft(input) {
  const product=normaliseProduct(input);
  const relationship=product.commercialRelationship;
  const disclosure=relationship==='none'?'No commercial relationship declared.':
    relationship==='unknown'?'Commercial relationship not confirmed — DO NOT publish.':
    relationship==='affiliate'?'Ad — affiliate link.':
    relationship==='gifted'?'Ad — gifted product.':'Ad — paid promotion.';
  const line0=['none','unknown'].includes(relationship)?'':disclosure+' ';
  const testLine=product.testStatus==='personally-tested'
    ? 'Here is my recorded test observation:'
    : 'I have not personally tested this product. Here is the observation to check:';
  return {
    schemaVersion:1,id:randomUUID(),createdAt:new Date().toISOString(),
    state:'draft',product,disclosure,
    script:line0+'Before you buy, let Granny try. Today, we are looking at '+product.name+
      '. '+testLine+' '+product.observedClaim+
      ' One thing to keep in mind: '+product.limitation+
      ' Check the source and decide what works for you. Granny’s got your back!',
    format:{aspectRatio:'9:16',voiceDirection:'Friendly Scottish Granny; no cloned voice without consent',visualDirection:'Cosy Granny and Buddy home; SL shield branding; use rights-cleared assets'},
    reviewChecklist:['Verify evidence and source','Check test status and claims','Confirm commercial relationship and disclosure','Check visual rights and safety','Approve exact script for video preparation'],
    approval:null
  };
}
function approveDraft(draft, reviewer, confirmed) {
  if (!draft || draft.schemaVersion!==1 || draft.state!=='draft' || draft.approval!==null) throw new Error('Unapproved draft required');
  if (confirmed!==true) throw new Error('Explicit manual confirmation required');
  if (draft.product.commercialRelationship==='unknown') throw new Error('Resolve commercial relationship before approval');
  normaliseProduct(draft.product);
  // Require nonempty script, format and checklist. The reviewer must inspect all content.
  text(draft.script,'script',3000);
  if(!Array.isArray(draft.reviewChecklist)||draft.reviewChecklist.length!==5) throw new Error('Review checklist required');
  const approved={...draft,state:'approved-for-video-prep'};
  return {...approved,approval:{reviewer:text(reviewer,'reviewer',100),approvedAt:new Date().toISOString(),digest:digest(approved)}};
}
function prepareVendorHandoff(draft) {
  if (!draft || draft.state!=='approved-for-video-prep' || !draft.approval ||
      draft.approval.digest!==digest(draft)) throw new Error('Valid approval for exact draft required');
  normaliseProduct(draft.product);
  if(draft.product.commercialRelationship==='unknown') throw new Error('Unconfirmed commercial relationship');
  return {
    schemaVersion:1,idempotencyKey:draft.id+':'+draft.approval.digest,
    approvedDraftId:draft.id,approvedAt:draft.approval.approvedAt,
    mode:'VIDEO_DRAFT_ONLY',publishingEnabled:false,automaticDispatch:false,
    make:{operation:'prepare-video-draft',route:'draft-only',requireManualStart:true},
    heygen:{script:draft.script,aspectRatio:'9:16',voiceDirection:draft.format.voiceDirection,avatar:'SELECT_EXISTING_APPROVED_AVATAR'},
    canva:{title:draft.product.name,aspectRatio:'9:16',visualDirection:draft.format.visualDirection,disclosure:draft.disclosure,template:'SELECT_APPROVED_GRANNY_TEMPLATE'},
    review:{status:'awaiting-final-video-review',manualPublishRequired:true,checklist:['Inspect rendered video and captions','Verify all claims and disclosures on screen','Review branding, rights and audio','Confirm final file before manual posting']},
    log:{product:draft.product.name,source:draft.product.source,evidenceDate:draft.product.checkedOn,status:'approved-for-video-prep'}
  };
}
module.exports={createDraft,approveDraft,prepareVendorHandoff};
