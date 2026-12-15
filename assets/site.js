// Browser-local product workspace. No tool call or payment leaves this page.
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const money = (n) => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'}).format(n);
const encoder = new TextEncoder();
const hex = (bytes) => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2,'0')).join('');
const shorten = (s) => `${s.slice(0,8)}…${s.slice(-6)}`;
// Copy feedback also works when clipboard access is unavailable.
document.addEventListener('click', async e => {
 const button = e.target.closest('[data-copy]'); if (!button) return;
 const value = button.dataset.copy, original = button.textContent;
 try { await navigator.clipboard.writeText(value); button.textContent = 'Copied'; }
 catch { const t = document.createElement('textarea'); t.value = value; document.body.append(t); t.select(); button.textContent = document.execCommand('copy') ? 'Copied' : 'Select to copy'; t.remove(); }
 setTimeout(() => { if(button.isConnected) button.textContent = original; },1800);
});
const dialog = $('#quick-jump');
function searchOpen() { dialog.showModal(); $('#search-input').focus(); }
$('#open-search')?.addEventListener('click', searchOpen);
$('#close-search')?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('click', e => { if(e.target === dialog || e.target.closest('a')) dialog.close(); });
$('#search-input')?.addEventListener('input', e => $$('#quick-jump nav a').forEach(a => a.hidden = !a.textContent.toLowerCase().includes(e.target.value.toLowerCase())));
document.addEventListener('keydown', e => { if((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); dialog.open ? dialog.close() : searchOpen(); } });
function tabs(selector, activate) {
 const buttons = $$(selector);
 buttons.forEach((b,i) => {
  b.addEventListener('click', () => activate(i));
  b.addEventListener('keydown', e => {
   let n;
   if(['ArrowRight','ArrowDown'].includes(e.key)) n = (i+1)%buttons.length;
   if(['ArrowLeft','ArrowUp'].includes(e.key)) n = (i+buttons.length-1)%buttons.length;
   if(e.key === 'Home') n=0; if(e.key === 'End') n=buttons.length-1;
   if(n !== undefined) { e.preventDefault(); activate(n); buttons[n].focus(); }
  });
 });
}
let signingKey;
async function signReceipt(data) {
 if(!crypto.subtle) throw new Error('Use HTTPS or localhost for receipt signing.');
 signingKey ??= crypto.subtle.generateKey('Ed25519', true, ['sign','verify']);
 const pair = await signingKey, payload = encoder.encode(JSON.stringify(data));
 const signature = await crypto.subtle.sign('Ed25519', pair.privateKey, payload);
 const valid = await crypto.subtle.verify('Ed25519',pair.publicKey, signature, payload);
 if(!valid) throw new Error('Receipt signature verification failed.');
 return {...data, public_key:hex(await crypto.subtle.exportKey('raw',pair.publicKey)),signature:hex(signature),verified:valid};
}
// Approval demo. The verdicts mirror the released engine: a hold writes no receipt until the call runs or is refused.
const presets = [
 {text:'Hold any refund over $50',kind:'refund',limit:50,amount:500},
 {text:'Cap refunds at $300 a day',kind:'cap',limit:300,amount:40},
 {text:'Hold service quotes over $300',kind:'quote',limit:300,amount:450},
 {text:'Never delete customer records',kind:'delete',limit:0,amount:0}
];
let rule = {...presets[0]}, decision = null, revision = 0, signing = false;
function describe(r) {
 if(r.kind === 'delete') return {tool:'customers.delete',summary:'Customer records can never be deleted.',title:'Delete customer record',meta:'Proposed by support agent, customer #1042',verdict:'block',reason:'The policy does not allow customers.delete.',yaml:'actions:\n  customers.delete:\n    risk: destructive\n    allowed: false'};
 if(r.kind === 'cap') return {tool:'refunds.create',summary:`Refunds are capped at ${money(r.limit)} a day.`,title:`Refund ${money(r.amount)}`,meta:'Proposed by support agent, 8th refund today',verdict:'block',reason:`$280.00 already refunded. This would make $320.00.`,yaml:`actions:\n  refunds.create:\n    risk: write\n    amount_field: amount\n    max_total_amount: {amount: ${r.limit}, per_seconds: 86400}`};
 const quote = r.kind === 'quote', tool = quote ? 'quotes.create' : 'refunds.create', hold = r.amount > r.limit;
 return {tool,summary:`${quote?'Service quotes':'Refunds'} above ${money(r.limit).replace('.00','')} require approval.`,title:`${quote?'Service quote':'Refund'} ${money(r.amount)}`,meta:quote?'Proposed by quoting agent, order #1042':'Proposed by support agent, order #1042',verdict:hold?'hold':'allow',reason:`${money(r.amount)} is ${hold?'over':'within'} the ${money(r.limit)} limit.`,yaml:`actions:\n  ${tool}:\n    risk: write\n    amount_field: amount\n    consent_over_amount: ${r.limit}`};
}
// The balance only moves for a refund that actually runs.
function effect(d, ran) {
 if(rule.kind === 'delete') return 'Record kept';
 if(rule.kind === 'quote') return ran ? 'Quote created' : 'No quote created';
 const start = rule.kind === 'cap' ? 920 : 1200;
 return ran ? `Balance ${money(start)} → ${money(start-rule.amount)}` : `Balance stays ${money(start)}`;
}
function render() {
 if(!$('#demo')) return;
 const d = describe(rule);
 const state = decision === 'approved' ? 'approved' : decision === 'denied' ? 'denied' : {hold:'held',allow:'allowed',block:'blocked'}[d.verdict];
 $('#action-block').dataset.state = state;
 $('#decision-status').textContent = state[0].toUpperCase()+state.slice(1);
 $('#rule-feedback').textContent = d.summary;
 $('#action-tool').textContent = d.tool; $('#action-title').textContent = d.title; $('#action-meta').textContent = d.meta;
 $('#decision-reason').textContent = decision === 'approved' ? 'A person approved it. It ran once.' : decision === 'denied' ? 'A person denied it. Nothing ran.' : d.reason;
 $('#effect-label').textContent = state === 'held' ? 'If approved' : 'Effect';
 $('#effect').textContent = effect(d, ['held','approved','allowed'].includes(state));
 $('#policy-preview').textContent = d.yaml;
 $('#decide').hidden = d.verdict !== 'hold';
 $('#approve').disabled = $('#deny').disabled = !!decision || signing;
}
async function writeReceipt(outcome) {
 const token = revision, d = describe(rule), ran = outcome === 'approved' || outcome === 'allowed';
 signing = true; render(); $('#decision-message').textContent = 'Signing…';
 const verdict = outcome === 'approved' ? 'NEEDS_CONSENT' : ran ? 'ALLOWED' : 'BLOCKED';
 const why = outcome === 'denied' ? 'a human denied this action' : d.reason;
 try {
  const receipt = await signReceipt({scope:'browser_simulation',verdict,reasons:[why,`outcome=${ran?'executed':'blocked'}`,`tool=${d.tool}`],amount:rule.amount,timestamp_utc:new Date().toISOString()});
  if(token !== revision) return;
  if(outcome === 'approved' || outcome === 'denied') decision = outcome;
  $('#decision-message').textContent = `${ran?'Executed (simulated)':'Not executed'}. Signed with Ed25519 and verified in this browser, key ${shorten(receipt.public_key)}.`;
  $('#receipt-json').textContent = JSON.stringify(receipt,null,2);
  $('#receipt').hidden = false;
 } catch(error) { if(token === revision) $('#decision-message').textContent = `No receipt, so nothing was changed. ${error.message}`; }
 finally { if(token === revision) { signing = false; render(); } }
}
function applyRule(next, index) {
 rule = {...next}; decision = null; signing = false; revision++;
 $('#rule-example').value = index >= 0 ? String(index) : '';
 $('#rule-input').value = rule.text;
 $('#receipt').hidden = true; $('#receipt').open = false;
 $('#decision-message').textContent = 'None yet. A held call gets a signed receipt once it runs or is refused.';
 render();
 const v = describe(rule).verdict;
 if(v !== 'hold') writeReceipt(v === 'allow' ? 'allowed' : 'blocked');
}
$('#edit-policy')?.addEventListener('click', e => {
 const editor = $('#policy-editor'); editor.hidden = !editor.hidden;
 e.currentTarget.setAttribute('aria-expanded', String(!editor.hidden));
 e.currentTarget.textContent = editor.hidden ? 'Edit policy' : 'Close editor';
});
const ruleHelp = $('#rule-error')?.textContent;
$('#rule-example')?.addEventListener('change', e => { $('#rule-error').textContent = ruleHelp; applyRule(presets[Number(e.target.value)], Number(e.target.value)); });
$('#rule-form')?.addEventListener('submit', e => {
 e.preventDefault(); const text = $('#rule-input').value.trim();
 const preset = presets.findIndex(p => p.text.toLowerCase() === text.toLowerCase());
 const match = text.match(/^hold (?:any )?(refund|service quote|quote)s? over \$(\d+(?:\.\d{1,2})?)\.?$/i);
 if(preset < 0 && !match) { $('#rule-error').textContent = 'Rule not applied. Try “Hold any refund over $100” or “Hold service quotes over $500”.'; return; }
 $('#rule-error').textContent = ruleHelp;
 if(preset >= 0) return applyRule(presets[preset], preset);
 const base = presets[match[1].toLowerCase().includes('quote') ? 2 : 0];
 applyRule({...base,text,limit:Number(match[2])}, -1);
});
$('#approve')?.addEventListener('click', () => { if(!signing && !decision) writeReceipt('approved'); });
$('#deny')?.addEventListener('click', () => { if(!signing && !decision) writeReceipt('denied'); });
$('#reset-decision')?.addEventListener('click', () => applyRule(presets[0], 0));
$('#try-demo')?.addEventListener('click', e => {
 e.preventDefault(); history.replaceState(null,'','#demo');
 if($('#decide').hidden || decision) applyRule(presets[0], 0);
 $('#demo').scrollIntoView({block:'nearest'}); $('#approve').focus({preventScroll:true});
});
tabs('[role="tab"][id^="setup-"]', i => $$('[role="tab"][id^="setup-"]').forEach((b,n) => { b.setAttribute('aria-selected',String(n===i)); b.tabIndex = n===i?0:-1; $(`#setup-panel-${n}`).hidden = n!==i; }));
let chain = [], tampered = false;
// SHA-256 chain: compute retained hashes before editing, recompute at validation time.
async function verifyChain() {
 let expectedPrevious='genesis';
 const validity=[];
 for(const {hash,...data} of chain) {
  const recomputed=await digest(data);
  validity.push({id:data.id,content_valid:recomputed===hash,link_valid:data.previous_hash===expectedPrevious});
  expectedPrevious=recomputed;
 }
 return validity;
}
const digest=async x => hex(await crypto.subtle.digest('SHA-256',encoder.encode(JSON.stringify(x))));
function renderChain(checks = []) {
 $('#chain-blocks').innerHTML = chain.map((r,i) => {
  const c = checks[i], bad = c && !(c.content_valid && c.link_valid);
  return `<li class="${bad?'invalid':''}"><span>#${r.id}</span><span>${money(r.amount)}</span><code>${shorten(r.hash)}</code><span class="check">${!bad?'Verified':!c.content_valid?'Edited':'Broken link'}</span></li>`;
 }).join('');
}
async function initializeChain() {
 if(!$('#chain-blocks')) return;
 try {
  let prev = 'genesis';
  for(const [i,amount] of [40,500,25].entries()) { const data = {id:1041+i,amount,previous_hash:prev}, hash = await digest(data); chain.push({...data,hash}); prev = hash; }
  renderChain(); $('#tamper').disabled = false; $('#chain-feedback').textContent = 'All 3 records match their hashes.';
 } catch(error) { $('#chain-feedback').textContent = `Verification unavailable: ${error.message}`; }
}
$('#tamper')?.addEventListener('click', async e => {
 const button = e.currentTarget; button.disabled = true;
 try {
  tampered = !tampered; chain[1].amount = tampered ? 50 : 500;
  renderChain(await verifyChain());
  button.textContent = tampered ? 'Restore #1042' : 'Change #1042 to $50';
  $('#chain-feedback').textContent = tampered ? '#1042 no longer matches its hash, so #1043 no longer links to it.' : 'Restored. All 3 records match their hashes.';
 } catch(error) { $('#chain-feedback').textContent = error.message; }
 finally { button.disabled = false; }
});
$('#audit-form')?.addEventListener('submit',e=> {
 e.preventDefault();
 const email=$('#audit-email').value.trim(), stack=$('#audit-stack').value;
 const body=`Work email: ${email}\nStack: ${stack}\n\nI'd like to arrange a free 48-hour shadow audit for my agent workflows.\n\nCompany:\nWorkflow and tools:\n`;
 const url=`mailto:narensara@usepanel.dev?subject=${encodeURIComponent('Free 48-hour Panel shadow audit')}&body=${encodeURIComponent(body)}`;
 $('#audit-feedback').textContent='Your email request is ready. Send it in your email app to arrange setup.';
 let fallback=$('#audit-mail-link');if(!fallback){fallback=document.createElement('a');fallback.id='audit-mail-link';fallback.className='link';$('#audit-form').append(fallback);}
 fallback.href=url;fallback.textContent='Open audit request email';location.href=url;
});
if($('#demo')) applyRule(presets[0], 0);
initializeChain();
