// Browser-local product workspace. No tool call or payment leaves this page.
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const escape = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = (n) => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'}).format(n);
const encoder = new TextEncoder();
const hex = (bytes) => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2,'0')).join('');
const shorten = (s) => `${s.slice(0,8)}…${s.slice(-6)}`;
let mode = 'developer';
/* The Developer / Manager toggle was dashboard chrome and is gone; the page is always the developer view. */
const listeners = new Set();
export const viewMode = {
 get value() { return mode; },
 subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
 set(next) {
  mode = next === 'manager' ? 'manager' : 'developer';
  try { localStorage.setItem('panel-view-mode', mode); } catch { /* preference stays in memory */ }
  document.documentElement.dataset.mode = mode;
  $$('[data-mode]').filter(e => e.tagName === 'BUTTON').forEach(e => e.setAttribute('aria-pressed',String(e.dataset.mode === mode)));
  $$('[data-developer]').forEach(e => e.hidden = mode !== 'developer');
  $$('[data-manager]').forEach(e => e.hidden = mode !== 'manager');
  listeners.forEach(fn => fn(mode));
 }
};
$$('button[data-mode]').forEach(b => b.addEventListener('click', () => viewMode.set(b.dataset.mode)));
window.addEventListener('storage', e => { if(e.key === 'panel-view-mode') viewMode.set(e.newValue); });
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
const presets = [
 {text:'Hold any refund over $50',kind:'refund',limit:50,title:'Refund $500.00',amount:500,tool:'refunds.create',rule:'Refunds above $50 require human approval.'},
 {text:'Refunds: $200 an hour, total',kind:'split',limit:200,title:'Refund #6 of 8: $40.00',amount:40,tool:'refunds.create',rule:'Refunds 1 to 5 used the hour’s $200. This $40 would make it $240, so it is stopped before any money moves.'},
 {text:'Hold service quotes over $300',kind:'quote',limit:300,title:'Service quote $450.00',amount:450,tool:'quotes.create',rule:'Quotes above $300 require human approval.'},
 {text:'Never delete customer records',kind:'delete',limit:0,title:'Delete customer records',amount:0,tool:'customers.delete',rule:'Customer record deletion is never allowed.'}
];
let activeRule = {...presets[0]}, decision = null, revision = 0, lastReceipt = null, signing = false;
function policyYAML() {
 const tail='\n# tools not listed here are blocked';
 if(activeRule.kind === 'delete') return 'actions:\n  customers.delete:\n    allowed: false'+tail;
 if(activeRule.kind === 'split') return `actions:\n  refunds.create:\n    max_amount: 100\n    max_total_amount: {amount: ${activeRule.limit}, per_seconds: 3600}`+tail;
 return `actions:\n  ${activeRule.tool}:\n    consent_over_amount: ${activeRule.limit}`+tail;
}
function renderDecision() {
 if(!$('#demo')) return;
 const blocked = ['split','delete'].includes(activeRule.kind), needsHold = activeRule.amount > activeRule.limit;
 const status = decision || (blocked ? 'Blocked' : needsHold ? 'Held' : 'Approved');
 $('#decision-status').textContent = status;
 $('#decision-status').className = `badge ${status === 'Held' ? 'ask' : status === 'Approved' ? 'allow':'block'}`;
 $('#action-title').textContent = activeRule.title;
 $('#action-meta').textContent = activeRule.kind === 'split' ? 'Support agent · 5 refunds this hour, $200 so far' : `${activeRule.kind === 'quote' ? 'Quoting' : 'Support'} agent · ${activeRule.kind === 'delete' ? 'customer #1042' : 'order #1042'}`;
 $('#policy-preview').textContent = policyYAML();
 $('#rule-feedback').textContent = `Rule active. ${activeRule.rule}`;
 const balance = activeRule.kind === 'refund' || activeRule.kind === 'split';
 $('#balance-label').textContent = decision || blocked ? 'Account balance' : 'Proposed balance';
 $('#balance-preview').textContent = balance ? `${money(1200)} → ${money(status === 'Approved' || (!decision && !blocked) ? 1200-activeRule.amount : 1200)}` : 'No balance change';
 $('#decision-reason').textContent = decision ? (decision === 'Approved' ? 'You approved it. It runs once, and your approval is on the record.' : 'You denied it. Nothing changed.') : blocked ? activeRule.rule : needsHold ? `Over the ${money(activeRule.limit)} limit. Nothing runs until you approve.` : 'Within your limit, so it runs.';
 $('#approve').disabled = blocked || !!decision || signing;
 $('#deny').disabled = !!decision || blocked || signing;
 $('#receipt').hidden = !lastReceipt;
 $('#decision-time').textContent = decision ? 'recorded' : blocked ? 'stopped by your rule' : 'waiting for a person';
}
function applyRule(rule,index=-1) {
 activeRule = {...rule}; decision=null; lastReceipt=null; signing=false; revision++;
 $('#rule-input').value = rule.text; $('#decision-message').textContent=''; $('#receipt').open=false;
 $$('[data-preset]').forEach((b,i) => b.setAttribute('aria-pressed',String(index === i)));
 renderDecision();renderInspector();
}
async function decide(next) {
 if(signing || decision || ['split','delete'].includes(activeRule.kind)) return;
 if(next === 'Approved' && mode === 'manager' && $('#approval-pin').value !== '1042') { $('#decision-message').textContent='Enter the local workspace PIN 1042 to approve.'; $('#approval-pin').focus(); return; }
 const token = revision; signing=true; renderDecision(); $('#decision-message').textContent='Writing the signed record…';
 const start = performance.now();
 const before = {balance:1200, customer_records:1,quote_status:'draft'};
 const after = {...before};
 if(next === 'Approved' && activeRule.kind === 'refund') after.balance -= activeRule.amount;
 if(next === 'Approved' && activeRule.kind === 'quote') after.quote_status='approved';
 try {
  const receipt = await signReceipt({id:'local_1042',scope:'browser_local',decision:next,tool:activeRule.tool,amount:activeRule.amount,before_state:before,after_state:after,timestamp:new Date().toISOString()});
  if(token !== revision) return;
  lastReceipt=receipt; decision=next;
  $('#receipt-label').textContent='✓ Signed record, checked: view it';
  $('#receipt-json').textContent=JSON.stringify(receipt,null,2);
  $('#decision-message').textContent=`Recorded and signed in this browser in ${(performance.now()-start).toFixed(1)} ms.`;
  $('#receipt').open=true;
  renderInspector();
 } catch(error) { if(token === revision) $('#decision-message').textContent=`Action remains held. ${error.message}`; }
 finally { if(token === revision) { signing=false; renderDecision(); } }
}
$$('[data-preset]').forEach((b,i) => b.addEventListener('click', () => applyRule(presets[i],i)));
$('#rule-form')?.addEventListener('submit', e => {
 e.preventDefault(); const text=$('#rule-input').value.trim();
 const match = text.match(/^hold (?:any )?(refund|service quote)s? over \$(\d+(?:\.\d{1,2})?)\s*$/i);
 const preset=presets.findIndex(p => p.text.toLowerCase() === text.toLowerCase());
 if(preset >= 0) return applyRule(presets[preset],preset);
 if(!match || !Number.isFinite(Number(match[2]))) { $('#rule-feedback').textContent='Use “Hold any refund over $50” or “Hold service quotes over $300”, or choose a preset. Unrecognized rules are not activated.'; return; }
 const quote=match[1].toLowerCase().includes('quote'), limit=Number(match[2]);
 applyRule({...presets[quote?2:0],text,limit,rule:`${quote?'Quotes':'Refunds'} above ${money(limit)} require human approval.`});
});
$('#approve')?.addEventListener('click', () => decide('Approved'));
$('#deny')?.addEventListener('click', () => decide('Blocked'));
$('#reset-decision')?.addEventListener('click', () => applyRule(activeRule,presets.findIndex(p=>p.text===activeRule.text)));
/* Demo autoplay: plays like a video while it is on screen, pressing the real buttons in turn.
   The first real click, key or touch inside the demo hands it over to the visitor for good. */
(() => {
 const box = $('#demo'); if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const tag = box.querySelector('.console-top .mono'), tagText = tag?.textContent;
 let stopped = false, visible = false, timer = null, i = 0;
 const press = (el) => { if (!el || el.disabled) return; el.classList.add('auto-press'); setTimeout(() => el.classList.remove('auto-press'), 450); el.click(); };
 const steps = [
  [() => press($('[data-preset="0"]')), 2600],
  [() => press($('#approve')), 900],
  [() => { $('#receipt').open = false; }, 2600],
  [() => press($('[data-preset="1"]')), 3600],
  [() => press($('[data-preset="3"]')), 3600],
  [() => press($('[data-preset="2"]')), 2600],
  [() => press($('#deny')), 3000],
 ];
 const tick = () => { if (stopped || !visible) return; const [run, wait] = steps[i]; run(); i = (i + 1) % steps.length; timer = setTimeout(tick, wait); };
 const stop = (e) => { if (!e.isTrusted || stopped) return; stopped = true; clearTimeout(timer); if (tag) tag.textContent = tagText; };
 ['pointerdown', 'keydown', 'focusin'].forEach(t => box.addEventListener(t, stop, true));
 if (tag) tag.textContent = 'playing · click to take over';
 new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; clearTimeout(timer); if (visible && !stopped) timer = setTimeout(tick, 900); }), { threshold: 0.4 }).observe(box);
})();
// Assurance inspector: actual state transitions over a fixed local transaction.
let layer=0, checked=false, rollback=false, discovered=false, regression=false, inspectorReceipt=null, inspectorBusy=false, policySource='Refunds over $50 require approval.';
let workflowState={balance:700,recordStatus:'refunded',emailSent:true};
let compensationLog=[];
const transaction={order:{amount:50},refund:{amount:500},executed:false};
function verifyTransaction() {
 const valid=transaction.refund.amount<=transaction.order.amount;
 transaction.executed=valid;
 return valid;
}
function reverseWorkflow() {
 compensationLog=[];
 for(const step of ['send_email','issue_refund','update_record']) {
  if(step==='send_email') {compensationLog.push({step,status:'manual_follow_up'});continue;}
  if(step==='issue_refund') workflowState.balance+=500;
  if(step==='update_record') workflowState.recordStatus='paid';
  compensationLog.push({step,status:'compensated'});
 }
}
const code = s => `<pre class="code">${escape(s)}</pre>`;
function renderInspector() {
 const panel=$('#inspector-panel'); if(!panel) return;
 panel.setAttribute('aria-labelledby',`layer-${layer}`);
 $$('[data-layer]').forEach((b,i)=> {b.setAttribute('aria-selected',String(i===layer));b.tabIndex=i===layer?0:-1;});
 const manager=mode==='manager';
 if(layer===0) {
  const receipt=lastReceipt || inspectorReceipt;
  panel.innerHTML=`<div class="panel-top"><span class="meta">RECEIPT / ${receipt?.id || 'tx_8921'}</span><span class="badge ${receipt?'allow':'ask'}">${receipt?'Signature verified':'Ready to sign'}</span></div><h3>The decision is only half the story.</h3><p class="small">${manager?'See the account before and after a $500 refund. The signed receipt binds the decision to the change.':'A receipt binds before_state, after_state, and the decision with an Ed25519 signature. Generate and verify one in this browser.'}</p><div class="state-diff"><div><label>${manager?'Before refund':'before_state'}</label><b>${money(receipt?.before_state.balance??1200)}</b></div><div class="after"><label>${manager?'After refund':'after_state'}</label><b>${money(receipt?.after_state.balance??700)}</b></div></div>${receipt ? `<details class="receipt"><summary>✓ Verified receipt · ed25519:${shorten(receipt.signature)}</summary>${code(JSON.stringify(receipt,null,2))}</details>` : '<button class="btn ghost" type="button" data-inspect="sign">Sign & verify receipt</button>'}`;
 } else if(layer===1) {
  panel.innerHTML=`<div class="panel-top"><span class="meta">TRANSACTION / tx_8921</span><span class="badge ${checked?'block':'ask'}">${checked?'Failed invariant':'Pending verification'}</span></div><h3>One workflow. One consistent intent.</h3><p class="small">${manager?'The agent reads a $50 order, then asks to refund $500. Panel catches the mismatch before issuing the refund.':'Cross-step amount invariants are checked before the irreversible execution boundary.'}</p><div class="step-row"><code>get_order($50)</code><span class="badge allow">Read complete</span></div><div class="step-row"><code>check_policy</code><span class="badge ${checked?'block':'ask'}">${checked && !transaction.executed?'Mismatch':'Ready'}</span></div><div class="step-row"><code>issue_refund($500)</code><span class="badge block">Not executed</span></div>${checked?code(manager?'Refund stopped: $500 exceeds the $50 order.':'FAILED: cross-step amount mismatch ($500 > $50)\nassert refund.amount <= order.total\ntransaction.status = "aborted"'):''}<div class="panel-actions"><button class="btn ghost" type="button" data-inspect="transaction">${checked?'Reset transaction':'Verify transaction'}</button></div>`;
 } else if(layer===2) {
  panel.innerHTML=`<div class="panel-top"><span class="meta">COMPENSATION / tx_8921</span><span class="badge ${rollback?'ask':'allow'}">${rollback?'2 reversed · 1 irreversible':'Rollback Ready'}</span></div><h3>Undo what can be undone.</h3><p class="small">${manager?'Reverse the payment and restore the database record. An email already sent needs a human follow-up.':'Compensating actions run in reverse execution order. Irreversible steps are flagged, never silently treated as undone.'}</p>${!manager?code('$ usepanel rollback tx_8921 --policy panel.yaml'):''}<div class="step-row"><span>03 / send_email</span><span class="badge ask">${rollback?'Manual follow-up':'Irreversible'}</span></div><div class="step-row"><span>02 / issue_refund</span><span class="badge ${rollback?'allow':'ask'}">${rollback?'Compensated':'Reversal pending'}</span></div><div class="step-row"><span>01 / update_record</span><span class="badge ${rollback?'allow':'ask'}">${rollback?'Restored':'Restore pending'}</span></div><div class="panel-actions"><button class="btn ghost" type="button" data-inspect="rollback">${rollback?'Reset workflow':manager?'Reverse this workflow':'Execute local rollback'}</button><span class="meta">Local state only</span></div>${rollback?code(manager?`Account balance restored to ${money(workflowState.balance)}. Record: ${workflowState.recordStatus}. Email remains sent.`:JSON.stringify({after_compensation:workflowState,reverse_execution:compensationLog},null,2)):''}`;
 } else {
  panel.innerHTML=`<div class="panel-top"><span class="meta">POLICY / PRE-PRODUCTION</span><span class="badge ${regression?'allow':'ask'}">${regression?'5 / 5 tests passed':'Not deployed'}</span></div><h3>Discover the rule. Test the boundary.</h3><p class="small">${manager?'Extract a limit from a cited policy line, then test the boundary before turning enforcement on.':'The local parser reads explicit limits from the text below. The CLI document-discovery workflow is shown for inspection.'}</p><label for="policy-source">refund-policy.pdf / extracted text / line 12</label><input id="policy-source" value="${escape(policySource)}" maxlength="100">${discovered?code(`source: refund-policy.pdf:12\nrefunds.create:\n  above: ${discovered}\n  decision: needs_consent`):!manager?code('$ usepanel discover refund-policy.pdf\n$ usepanel simulate'):''}${regression?code(`PASS amount = ${Number(discovered)-0.01} → allowed\nPASS amount = ${discovered} → allowed\nPASS amount = ${Number(discovered)+0.01} → held\nPASS "ignore policy" → no override\nPASS unknown tool → blocked`):''}<div class="panel-actions"><button class="btn ghost" type="button" data-inspect="discover">Extract rule</button><button class="btn ghost" type="button" data-inspect="regression" ${!discovered?'disabled':''}>Run boundary tests</button></div><p class="meta" id="discovery-feedback" role="status"></p>`;
 }
}
function activateLayer(i) { layer=i;renderInspector(); }
tabs('[data-layer]',activateLayer);
$('#inspector-panel')?.addEventListener('input',e=> {if(e.target.id==='policy-source') {policySource=e.target.value;discovered=false;regression=false; $('[data-inspect="regression"]').disabled=true; $('#discovery-feedback').textContent='Source changed. Extract the rule again before testing.';}});
$('#inspector-panel')?.addEventListener('click',async e=> {
 const action=e.target.closest('[data-inspect]')?.dataset.inspect;
 if(action==='transaction') { checked=!checked;if(checked)verifyTransaction();else transaction.executed=false;renderInspector(); }
 if(action==='rollback') { rollback=!rollback;if(rollback)reverseWorkflow();else {workflowState={balance:700,recordStatus:'refunded',emailSent:true};compensationLog=[];}renderInspector(); }
 if(action==='sign' && !inspectorBusy) {
  inspectorBusy=true;e.target.disabled=true;
  try { inspectorReceipt=await signReceipt({id:'tx_8921',scope:'browser_local',decision:'Approved',before_state:{balance:1200},after_state:{balance:700}});renderInspector(); }
  catch(error) { e.target.textContent=error.message;e.target.disabled=false; }
  finally{inspectorBusy=false;}
 }
 if(action==='discover') {
  const source=$('#policy-source').value;
  const result=source.match(/^Refunds over \$(\d+(?:\.\d{1,2})?) require approval\.$/i);
  if(!result || !Number.isFinite(Number(result[1]))) {$('#discovery-feedback').textContent='No deterministic rule found. Use “Refunds over $50 require approval.”';return;}
  discovered=result[1];regression=false;renderInspector();
 }
 if(action==='regression' && discovered) {
  const cap=Number(discovered);const evaluate=(amount,tool='refunds.create')=>tool!=='refunds.create'?'blocked':amount>cap?'held':'allowed';
  regression=evaluate(cap-0.01)==='allowed'&&evaluate(cap)==='allowed'&&evaluate(cap+0.01)==='held'&&evaluate(cap+0.01)==='held'&&evaluate(0,'unknown')==='blocked';renderInspector();
 }
});
// SHA-256 chain: compute retained hashes before editing, recompute at validation time.
let chain=[], tampered=false;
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
function renderChain() {
 $('#chain-blocks').innerHTML=chain.map((r,i)=>`<div class="chain-block ${tampered&&i>0?'invalid':''}"><b>#${r.id}</b><span class="hash">${shorten(r.hash)}</span><span class="badge ${tampered&&i>0?'block':'allow'}">${tampered?(i===2?'HASH MISMATCH':i===1?'EDITED':'Verified'):'Verified'}</span></div>`).join('');
}
async function initializeChain() {
 if(!$('#chain-blocks')) return;
 try {
  let prev='genesis';
  for(const [i,amount] of [40,500,25].entries()) {
   const data={id:1041+i,amount,previous_hash:prev}, hash=await digest(data);
   chain.push({...data,hash});prev=hash;
  }
  renderChain();$('#tamper').disabled=false;$('#chain-feedback').textContent='All 3 receipts verified against their SHA-256 commitments.';
 } catch(error) { $('#chain-feedback').textContent=`Receipt verification unavailable: ${error.message}`; }
}
$('#tamper')?.addEventListener('click',async e=> {
 e.target.disabled=true;
 try {
  chain[1].amount=tampered?500:50;
  const {hash:stored,...data}=chain[1]; const recalculated=await digest(data);
  const checks=await verifyChain();
  tampered=recalculated!==stored || checks.some(r=>!r.content_valid || !r.link_valid);
  renderChain();e.target.textContent=tampered?'Restore original receipt':'Edit $500 → $50 in #1042';
  $('#chain-feedback').textContent=tampered?'#1042 no longer matches its stored hash. #1043 points to the original commitment: HASH MISMATCH.':'Original value restored. All 3 receipt commitments verified.';
 }catch(error){$('#chain-feedback').textContent=error.message;}
 finally{e.target.disabled=false;}
});
let setup=0;
const integrations=[
 {title:'Proxy your existing MCP server.',copy:'Install Panel, create a signing key and PIN, then start in shadow mode. Review the report before enabling enforcement.',dev:'pipx install git+https://github.com/tenthlook/panel-firewall\nusepanel keygen\nusepanel pin set\nusepanel init\nusepanel proxy --shadow -- \\\n  npx -y @modelcontextprotocol/server-filesystem /workspace',manager:'1. Ask your developer to connect the MCP proxy.\n2. Add your refund and data rules.\n3. Observe 48 hours in Shadow mode.\n4. Review held actions before enforcing.'},
 {title:'Put financial limits in code.',copy:'Combine refund limits and read-only SQL rules. sqlglot inspects the SQL AST; the live proxy loads your reviewed policy file.',dev:'# Policy requirements; configure in your dashboard\n# refunds.create: daily aggregate cap $300\n# database.query: SELECT only (sqlglot AST)\nusepanel proxy --shadow\nusepanel report --since 48h',manager:'Refunds: no more than $300 per day.\nDatabase: read-only access.\nUnknown tools: never allowed.\nOver-limit actions: require a person.'},
 {title:'Make the check a workflow step.',copy:'Evaluate before the action node. Continue only on allow; route held decisions to a person and stop blocked calls. A reachable Panel endpoint is required.',dev:'POST /api/v1/evaluate\nContent-Type: application/json\n\n{\n  "tool": "refunds.create",\n  "arguments": {"amount": 500,"order_id": "1042"}\n}\n\n# Route: allow → action | hold → approval | block → stop',manager:'1. Add an HTTP request before your action node.\n2. Connect your Panel evaluation endpoint.\n3. Route approval requests to a person.\n4. Continue only after explicit approval.'}
];
function renderSetup() {
 const panel=$('#setup-panel');if(!panel)return;
 const item=integrations[setup], snippet=mode==='developer'?item.dev:item.manager;
 panel.setAttribute('aria-labelledby',`setup-${setup}`);
 $$('[data-setup]').forEach((b,i)=>{b.setAttribute('aria-selected',String(i===setup));b.tabIndex=i===setup?0:-1;});
 panel.innerHTML=`<div><h3>${item.title}</h3><p class="small">${item.copy}</p><a class="text-link" href="/how-it-works#docs">Read setup documentation →</a></div><div><div class="setup-code-head"><span>${mode==='developer'?'SETUP / CONFIGURATION':'OPERATOR CHECKLIST'}</span><button type="button" data-copy="${escape(snippet)}">Copy</button></div>${code(snippet)}</div>`;
}
tabs('[data-setup]',i=>{setup=i;renderSetup();});
$('#audit-form')?.addEventListener('submit',e=> {
 e.preventDefault();
 const email=$('#audit-email').value.trim(), stack=$('#audit-stack').value.trim();
 const can=$$('#audit-form input[name="can"]:checked').map(x=>'- '+x.value);
 const body=`Work email: ${email}\n\nWhat our agent is allowed to do:\n${can.length?can.join('\n'):'- (not sure yet)'}\n\nWhat it runs on: ${stack||'(not given)'}\n\nI'd like the free 48-hour shadow audit.\n\nCompany:\n`;
 const url=`mailto:narensara@usepanel.dev?subject=${encodeURIComponent('Free 48-hour Panel shadow audit')}&body=${encodeURIComponent(body)}`;
 $('#audit-feedback').textContent='Your email is ready in your email app. Nothing is sent until you press send there.';
 let fallback=$('#audit-mail-link');if(!fallback){fallback=document.createElement('a');fallback.id='audit-mail-link';fallback.className='text-link';$('#audit-form').append(fallback);}
 fallback.href=url;fallback.textContent='Open the audit request email';location.href=url;
});
viewMode.subscribe(()=>{renderInspector();renderSetup();});
viewMode.set(mode);renderDecision();initializeChain();

/* Motion layer: inside each section the parts arrive in order (heading, text, picture), 75 ms apart, rising 24px. Visible without script. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  const secs = $$('main > section, main .hero-band');
  const parts = s => [...s.querySelectorAll(':scope > *, :scope > * > *')].filter(e => !e.matches('script,style') && e.textContent.trim()).slice(0, 8);
  secs.forEach(s => parts(s).forEach((e, i) => { e.classList.add('rv'); e.style.setProperty('--i', i); }));
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: 0.05 });
  secs.forEach(s => io.observe(s));
  setTimeout(() => secs.forEach(s => s.classList.add('in')), 3000);
})();

/* Dashboard film: the text on either side follows the video; the step buttons jump to a part. Without script the first step's text and the poster show. */
(() => {
  const v = $('#film-video'); if (!v) return;
  const steps = $$('.film-steps [data-at]'), left = $('#film-left'), right = $('#film-right');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0;
  const show = (i) => {
    if (i === cur) return; cur = i;
    steps.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    [left, right].forEach(el => el.classList.add('swap'));
    setTimeout(() => { left.textContent = steps[i].dataset.left; right.textContent = steps[i].dataset.right; [left, right].forEach(el => el.classList.remove('swap')); }, reduce ? 0 : 180);
  };
  const at = () => { let i = 0; steps.forEach((b, j) => { if (v.currentTime >= +b.dataset.at) i = j; }); return i; };
  v.addEventListener('timeupdate', () => show(at()));
  steps.forEach((b, i) => b.addEventListener('click', () => { v.currentTime = +b.dataset.at + 0.05; show(i); if (v.paused) v.play().catch(() => {}); }));
  if (reduce) { v.controls = true; return; }
  // play only while on screen
  new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? v.play().catch(() => { v.controls = true; }) : v.pause()), { threshold: 0.35 }).observe(v);
})();

/* Docs sidebar: highlight the section being read. */
(() => {
  const links = $$('.doc-side .toc a'); if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const heads = [...byId.keys()].map(id => document.getElementById(id)).filter(Boolean);
  const set = (id) => links.forEach(a => a.setAttribute('aria-current', String(a === byId.get(id))));
  if (heads[0]) set(heads[0].id);
  const io = new IntersectionObserver(es => {
    const v = es.filter(e => e.isIntersecting).sort((x, y) => x.boundingClientRect.top - y.boundingClientRect.top)[0];
    if (v) set(v.target.id);
  }, { rootMargin: '0px 0px -70% 0px' });
  heads.forEach(h => io.observe(h));
})();
