import { home } from './home.mjs';
const R = 'https://github.com/tenthlook/panel-firewall';
const mail = (s) => `mailto:narensara@usepanel.dev?subject=${encodeURIComponent(s)}`;
const head = (h, lede) => `<div class="narrow page-head"><h1 class="page-h1">${h}</h1><p class="lede">${lede}</p></div>`;
// The hands-on offer on /pricing. A full-width band under the plan cards, not a fourth card.
// `offer` is the terms line: to start charging, replace that one string with the price; the markup stays.
const REVIEW = {
  heading: 'Agent risk review',
  lead: 'The hands-on version of Audit, free for a few design partners: we do it with you once, then you carry on with Audit, or with Managed if you want us to keep it current.',
  intro: 'For teams running agents that can refund, email customers or change records, and especially agencies running bots across client accounts. We work through your agents with you, from what they can reach to enforcement switched on, and write down what we found, including what Panel cannot cover.',
  get: [
    'Every action your agents can reach across your tool surface, mapped.',
    'The reachable outcomes nobody approved, each with the exact sequence of calls that gets there.',
    'Your policy files, written with you, not handed to you.',
    'Shadow mode running against your real traffic, then enforcement turned on.',
    'A written report: what was reachable before, what is blocked now, what still needs a person, and what Panel does not cover for you. It names the gaps, including tools we have no state model for and misuse that only shows up across conversations, which per-conversation checks cannot catch.',
  ],
  need: [
    'Your tool definitions: the schemas your agent actually calls.',
    'A technical contact who can put a proxy in front of those calls.',
    'Two calls, about an hour in total.',
    '48 hours of real traffic through shadow mode.',
    'Permission to use what we learn, anonymised by default. We name you only if you agree to that separately.',
  ],
  offer: '<strong>Free, for a small number of design partners.</strong> The exchange: you get the review, we get to write up what we find.',
  action: ['Email about a review', mail('Agent risk review')],
};
const reviewBand = (r) => `<section class="review-band" aria-labelledby="review-h">
  <h2 id="review-h">${r.heading}</h2>
  <p class="review-lead">${r.lead}</p>
  <p class="review-intro">${r.intro}</p>
  <div class="review-cols">
    <div><h3>What you get</h3><ul>${r.get.map((x) => `<li>${x}</li>`).join('')}</ul></div>
    <div><h3>What we need from you</h3><ul>${r.need.map((x) => `<li>${x}</li>`).join('')}</ul></div>
  </div>
  <div class="review-act"><p class="review-offer">${r.offer}</p><a class="btn" href="${r.action[1]}">${r.action[0]}</a></div>
</section>`;
const tbl = (cols, rows) => `<div class="table-wrap" tabindex="0"><table><thead><tr>${cols.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;

export const pages = [
  {
    path: '/',
    title: 'Panel: runtime authorization for AI agents',
    desc: 'Your AI agents can move money and change production data. Panel decides before they act, proves every decision, and undoes what gets through. Open source, self-hosted.',
    hero: true,
    body: home,
  },

  {
    path: '/how-it-works',
    title: 'Architecture and data flow',
    desc: 'Where Panel sits, what it sees, what leaves your environment (nothing by default), how it fails per action class, and its latency with hardware and method.',
    body: `${head('Where Panel sits, what it sees, what leaves', 'For the engineer who will deploy it. Panel is an enforcement point you run next to the things an agent can do. This page is the data-flow and failure model, stated so you can check it against the code. Setup steps are in <a href="/docs">the docs</a>; keys, receipts and the threat model are on <a href="/security">security</a>.')}
<section><div class="narrow prose">
<h2 id="numbers">The numbers, and where they come from</h2>
${tbl(['Figure', 'What it is', 'Source'], [
  ['1.15 ms p50, 3.1 ms p95, on AC power, on a new ledger', 'One allowed call through <code>Firewall.handle</code>, including ledger writes and the Ed25519 signature, on a ledger that starts empty and holds about 1,000 receipts by the end of the run. It moves with power and thermal state: on battery the same machine measured 1.79 ms p50, 3.14 ms p95. Method and hardware <a href="#latency">below</a>.', '<code>usepanel bench</code> (runs <a href="' + R + '/blob/main/eval/latency.py">eval/latency.py</a>); recorded run: <a href="' + R + '/blob/main/results/eval/latency_stage1.json">results/eval/latency_stage1.json</a>'],
  ['1,208 tests passing, 7 skipped', 'The repository test suite, <code>pytest</code>, on a clean checkout of the 0.4.0 release commit in a fresh virtualenv.', 'Run it from a checkout.'],
  ['3 of 3', 'Sample receipt logs judged correctly by the standalone verifier: the good one passes, the tampered and truncated copies fail.', '<code>usepanel verify-kit</code>, or <a href="/verify#tamper-demo">verify it yourself</a> without installing Panel'],
  ['5 of 8', 'Parallel $40 refunds admitted under a $200 hourly cap by the cumulative invariant (per-call checks admit all 8).', '<code>usepanel demo --split</code>, <a href="#split">below</a>']])}
<h2 id="docs">Where it sits</h2>
<div class="flow" role="img" aria-label="An agent's action goes to the Panel enforcement point, which checks it against the signed policy it already holds, reserves any cumulative amount in the same write as the check, holds it for a person or blocks it or executes it once, then captures before and after state and writes a signed receipt. Allowed actions go on to the system of record. Receipts go to the local ledger, and optionally to the hosted inbox and archive.">
 <div class="flow-row">
  <div class="node">agent</div>
  <div class="edge"><span>action</span></div>
  <div class="node node-panel"><b>Panel enforcement point</b>
   <ol>
    <li>check against the signed policy it already holds (local, deterministic)</li>
    <li>reserve any cumulative amount in the same write as the check</li>
    <li>hold for a person, or block, or execute once</li>
    <li>capture before/after state, write a signed receipt</li>
   </ol>
  </div>
  <div class="edge"></div>
  <div class="node">the system of record <small>(payments, database, API)</small></div>
 </div>
 <div class="flow-down"></div>
 <div class="flow-row flow-row-b">
  <div class="node">local ledger + receipts</div>
  <div class="edge"><span>optional</span></div>
  <div class="node node-dim">hosted inbox and archive</div>
 </div>
</div>
<p>Integrations route actions through it: an MCP proxy, native connectors (Stripe test mode, Shopify development stores, SQLite) and a Python library. MCP is one way in; the decision engine is the same for all of them.</p>

<h2>What it sees</h2>
<p>The tool name and the full arguments of every action routed through it, the before/after state a connector exposes, and who the caller says is acting. It sees nothing it is not routed: an agent with another path to a tool bypasses it (see <a href="/limits">what Panel does not do</a>).</p>

<h2>What leaves your environment</h2>
<ul>
<li><strong>By default, nothing.</strong> Policy decisions, the ledger, receipts and the signing key stay on your hosts. No telemetry is on by default.</li>
<li><strong>If you connect the hosted inbox</strong> it receives data-minimised records: a hash of each action, the verdict, the rule that fired, the policy hash, a scrubbed one-sentence summary and the signed receipt itself. Not the arguments, not who approved.</li>
<li><strong>If you opt in to exploit telemetry</strong> (<code>telemetry: true</code>) it sends anonymised signatures of blocked patterns. Off unless you turn it on.</li>
</ul>

<h2 id="decision-path">What is in the decision path</h2>
<p>The allow / needs_consent / block verdict comes from <code>policy.evaluate</code>: a pure function of the action, your YAML policy and a snapshot of the ledger. Same inputs, same verdict. No language model, no embedding and no network call is involved, and anything it cannot interpret is a block.</p>
<p>One statistical component can sit in the path, and only if you turn it on: <code>anomaly.check</code> (<code>panel_firewall/firewall/anomaly.py</code>, called from <code>engine.py</code>). It is off by default and runs only when the policy has a top-level <code>anomaly:</code> key. It compares an action with percentiles and z-scores over this deployment's own executed history. It can only move a verdict toward more restriction: from allow to needs_consent, in enforce mode, for a non-read action, and only when you set <code>anomaly.hold_severity</code>. It never blocks, and it never allows anything the deterministic engine held or blocked. So the precise claim is: <strong>no model decides, and nothing statistical can grant or refuse; an opt-in statistical check can hold an action for a person.</strong></p>
<p>Panel does not learn enforceable rules from traces. Two attempts at automatic rule discovery, free and targeted, produced no rule we would enforce; the null result is written up in <a href="${R}/blob/main/docs/NEGATIVE_RESULTS.md">docs/NEGATIVE_RESULTS.md</a>. See also <a href="/limits">what Panel does not do</a>. What it has instead is deterministic: per-call rules, cumulative invariants reserved in the same write as the check, simulation against a copy of the ledger, and a rollback plan computed before anything runs.</p>

<h2>The control plane is never in the decision path</h2>
<p>Enforcement points decide locally against a signed policy bundle they already hold. If the control plane is slow, wrong or gone, they keep enforcing the last good bundle. A lapsed lease is reported as stale and changes no decision. This is enforced by tests in the repository, not by convention: <a href="${R}/tree/main/spec/interfaces">the four published interfaces</a>.</p>

<h2>Fail posture, per action class</h2>
${tbl(['Action class', 'If Panel itself cannot decide', 'Evidence'], [
  ['Writes: payments, production data, anything that changes state', '<strong>Fails closed.</strong> The call is blocked. This is the default for everything, and the only option for a write.', 'A signed receipt saying it was blocked and why.'],
  ['Read-only, no caps, and the rule says <code>fail_posture: open</code>', 'The call runs.', 'A signed receipt explicitly marked <strong>unenforced</strong>, so the gap is in the evidence and not silent. If the receipt cannot be written, the call is not made.'],
  ['Unlisted tools', 'Blocked. <code>default_allow: false</code> is the only accepted value.', 'Signed refusal.']])}
<p>The policy is the most dangerous input Panel accepts. A policy bundle is signed, strictly validated (a blank field, a missing field, a wrong type or a truncated file is rejected with a reason), rolled out progressively by percentage, and replaced by the last good bundle automatically if it crashes evaluation. A bad bundle never takes the enforcement point down. This is the lesson of a 2025 cloud outage in which a policy change with blank fields was replicated worldwide in seconds and crash-looped the component that checked policy on every call.</p>

<h2 id="latency">Latency, hardware and method</h2>
<p>1.15 ms median, 3.1 ms p95, 6.7 ms p99 for one allowed call through <code>Firewall.handle</code>: policy check, reservation, file-backed SQLite ledger writes, transaction record, state capture and Ed25519 signature. Method: 1,000 distinct calls to a fake connector, <code>perf_counter_ns</code> around each, 50 warm-up calls discarded; power: AC. Hardware: Apple M4, 10 cores, 16 GB, macOS 26.4, Python 3.11. The figure moves with power and thermal state: on battery, the same machine measured 1.79 ms p50 and 3.14 ms p95 warmed up, and 2.10 ms and 5.35 ms on a cold run (<code>usepanel bench</code> on the 0.4.0 commit). Ledger size: the run starts from an empty ledger and ends with about 1,000 receipts. With 100,000 receipts already in the ledger, the same method measured 1.93 ms p50 and 3.55 ms p95, against 1.62 ms and 2.52 ms with 1,000 (both on battery, same machine, same session; <a href="${R}/blob/main/eval/latency_scaling.py">eval/latency_scaling.py</a>). It excludes the network, the model and the tool's own time, which dominate any real call. Run it yourself with <code>usepanel bench --out latency.json</code>. Script and raw numbers: <a href="${R}/blob/main/eval/latency.py">eval/latency.py</a>, <a href="${R}/blob/main/results/eval/latency_stage1.json">results/eval/latency_stage1.json</a>.</p>
<p>Earlier versions of this site quoted a lower figure measured on a previous release. Re-measuring found a defect in the current development version (transaction grouping re-read a conversation's whole history on every call, 17 ms median after 1,000 calls); it is fixed, with a regression test, and the figure above is the corrected one. The old figure described an older, smaller code path.</p>
</div></section>
<section><div class="narrow prose">
<h2 id="split">Each refund legal. Together, a breach.</h2>
<p class="bigfig"><span class="fig">5 of 8</span>parallel $40 refunds are admitted by a $200 hourly cap. Per-call authorization cannot see the sum; a cumulative invariant, reserved in the same write as the check, can.</p>
<figure class="chart"><div class="bars" role="img" aria-label="Eight $40 refunds against a $200 hourly cap: the first five, up to $200 cumulative, are admitted; the sixth to eighth would breach it and are refused."><div class="capline"><span>$200 hourly cap</span></div><div class="bar ok" style="height:11%"><span>$40</span></div><div class="bar ok" style="height:22%"><span>$80</span></div><div class="bar ok" style="height:33%"><span>$120</span></div><div class="bar ok" style="height:44%"><span>$160</span></div><div class="bar ok" style="height:55%"><span>$200</span></div><div class="bar no" style="height:66%"><span>$240</span></div><div class="bar no" style="height:77%"><span>$280</span></div><div class="bar no" style="height:88%"><span>$320</span></div></div>
   <div class="bar-labels" aria-hidden="true"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span></div><p class="legend">Solid: admitted, refunds 1 to 5. Striped: refused at the moment of the check, refunds 6 to 8. Bars show the running total.</p></figure>
<pre tabindex="0">$ pipx run --spec git+https://github.com/tenthlook/panel-firewall \\
    usepanel demo --split
per-call checks only
  8 executed, 0 refused
  money out $320 (cap $200)
cumulative invariant
  5 executed, 3 refused
  money out $200 (cap $200)
  refused: cumulative 240 in
  3600s would exceed 200
undo
  8 x payments.refund
  -> payments.reverse_refund
no inverse
  8 x email.send_receipt
  manual remediation required</pre>
<p class="meta">Output of <code>usepanel demo --split</code>, re-flowed to fit. No account, no network, a temporary key and ledger.</p>
<h2 id="recover">Recovery is a plan you can read.</h2>
<p class="lead">Panel plans the undo before anything runs, and lists what it cannot do instead of pretending.</p>
<div class="plan">
  <div class="ok"><span class="pill">compensatable</span><h3>Can be undone</h3><p><strong>3 × <code>payments.refund</code>.</strong> Each has a reverse step, <code>payments.reverse_refund</code>, written into the plan.</p></div>
  <div class="no"><span class="pill">irreversible</span><h3>Cannot be undone</h3><p><strong>3 × <code>email.send_receipt</code>.</strong> A sent email cannot be unsent. The plan marks these irreversible: no inverse exists.</p></div>
  <div class="hand"><span class="pill">manual</span><h3>Needs a person</h3><p><strong>The irreversible steps, and the run itself.</strong> Manual remediation is listed for a human. Nothing runs from the page; a plan runs only from a confirmed command.</p></div>
 </div>
<p>To review a plan and run it after confirming: <code>usepanel rollback &lt;transaction_id&gt; --policy panel.yaml</code>. It prints the plan first; nothing runs until a person confirms, and a rollback runs at most once. See <a href="/limits">what it cannot undo</a>.</p>
<figure class="pic"><img src="/assets/img/rollback.png" width="1568" height="670" alt="A rollback plan preview: three payments.refund steps marked compensatable with their reverse_refund actions, and three email.send_receipt steps marked irreversible, manual remediation required." loading="lazy"><figcaption>The plan as the product prints it. Nothing runs from here.</figcaption></figure>
</div></section>
<section class="band" id="inbox"><h2>The approval inbox</h2><p>Exact arguments, the running total against the limit, who is asking and for whom, whether it can be undone, and when it expires. Approve and Deny cost the same.</p><figure class="pic"><img src="/assets/img/inbox.png" width="1512" height="804" alt="The Panel approval inbox showing a held payments.refund of 60: the rule that fired, the agent and delegating human, the exact arguments, a bar showing 120 already used plus this 60 of a 200 limit, and a Can be compensated badge with the compensating action." loading="lazy"><figcaption>The local approval inbox, as it is. Screenshot of a held $60 refund.</figcaption></figure>
</section>
<section class="band" id="assurance">
 <div class="section-head"><div><h2>From permission to proof</h2></div><p>One policy boundary. Four layers of assurance.<br>Inspect the mechanics behind every action.</p></div>
 <div class="inspector"><div class="inspector-tabs" role="tablist" aria-label="Assurance layers" aria-orientation="vertical">
  <button id="layer-0" role="tab" aria-selected="true" aria-controls="inspector-panel" tabindex="0" data-layer="0"><span>Counterfactual state diffs<small>& Ed25519 receipts</small></span></button>
  <button id="layer-1" role="tab" aria-selected="false" aria-controls="inspector-panel" tabindex="-1" data-layer="1"><span>Multi-step transaction<small>assurance</small></span></button>
  <button id="layer-2" role="tab" aria-selected="false" aria-controls="inspector-panel" tabindex="-1" data-layer="2"><span>Compensating rollback<small>in one command</small></span></button>
  <button id="layer-3" role="tab" aria-selected="false" aria-controls="inspector-panel" tabindex="-1" data-layer="3"><span>Policy discovery<small>& pre-prod simulation</small></span></button>
 </div><div id="inspector-panel" role="tabpanel" aria-labelledby="layer-0" tabindex="0"></div></div>
</section>

<section class="band" id="install"><div class="section-head"><div><h2>Setup for MCP, Stripe, Postgres and automation tools</h2></div><p>Keep your agent and your tools.<br>Put Panel between them.</p></div>
 <div class="setup-card"><div class="setup-tabs" role="tablist" aria-label="Integration setup">
 <button id="setup-0" role="tab" aria-selected="true" aria-controls="setup-panel" data-setup="0">Claude Desktop / Cursor</button><button id="setup-1" role="tab" aria-selected="false" aria-controls="setup-panel" tabindex="-1" data-setup="1">Stripe & Postgres</button><button id="setup-2" role="tab" aria-selected="false" aria-controls="setup-panel" tabindex="-1" data-setup="2">n8n / Make / GoHighLevel</button></div><div id="setup-panel" role="tabpanel" aria-labelledby="setup-0" tabindex="0"></div></div>
</section>
`,
  },

  {
    path: '/verify',
    title: 'Verify it yourself',
    desc: 'Download a sample receipt chain, a tampered copy and a truncated copy, and the dependency-free verifier. Watch it pass the good one and fail the others.',
    body: `${head('Verify it yourself', 'An auditor can check Panel receipts without Panel, without an account and without trusting us. Python 3.9 or later, nothing to install.')}
<section><div class="narrow prose">
<p><a class="btn" href="/assets/verify/panel-verify-kit.zip">Download the kit (zip, 32 KB)</a> or read the files in <a href="${R}/tree/main/spec/verify">spec/verify</a>. With Panel installed, <code>usepanel verify-kit</code> runs the same kit.</p>
<h2>The one line</h2>
<pre tabindex="0">cd panel-verify-kit/verify
python3 ../panel_verify.py sample/log.json --pubkey "$(cat sample/pubkey.txt)" \\
  --checkpoint sample/checkpoint.json --details sample/details.json</pre>
<p>Or all three samples at once: <code>sh verify.sh</code>. Its expected output is in <code>EXPECTED_OUTPUT.txt</code>.</p>
<p>Exit <code>0</code> and the word VALID mean every receipt is signed by that key, none was edited, deleted, inserted or reordered, nothing newer than the checkpoint was removed, and each action record matches the hash the receipt signed. Anything else prints the index of the first receipt that fails.</p>
<h2>What you will see</h2>
${tbl(['Directory', 'Contents', 'Result'], [['sample', '9 receipts from a refund agent across a policy change at 13:30', 'VALID, exit 0'], ['sample-tampered', 'receipt 4 changed from BLOCKED to ALLOWED', 'BROKEN at index 3, exit 1'], ['sample-truncated', 'the three newest receipts deleted', 'BROKEN: the checkpoint recorded 9, the log has 6, exit 1']])}
<h2>What did the policy say at 14:02 last Tuesday?</h2>
<pre tabindex="0">python3 policy_at.py sample/policy_history.json --at 2026-12-08T14:02:00Z</pre>
<p>Returns the policy in force at that instant (the one tightened at 13:30, which is why an $80 refund at 14:02 was held for a human). <code>--known-at</code> asks what the log believed at a later time; <code>--sha</code> looks up the exact policy a receipt names. The text is re-hashed, so an edited history is reported.</p>
<h2>What a receipt does and does not prove</h2>
<ul><li>It proves who signed what, and that it was not altered since.</li><li>With a checkpoint kept somewhere the log's host cannot edit, it proves nothing was removed from the end.</li><li>It does <strong>not</strong> prove the action was safe or the policy was good. It does not prove who the agent was: identity fields are recorded as asserted by the caller until something vouches for them.</li><li>The sample signing key is public. Pin a key you obtained out of band for a real log.</li></ul>
<p>The formats are frozen and versioned: <a href="${R}/blob/main/spec/SPEC.md">receipt log spec</a>, <a href="${R}/blob/main/spec/SCHEMA.md">action-record schema with its compatibility policy</a>. A verifier that meets a record from a newer major version says so and refuses to certify it; it never silently passes.</p>
</div></section>
<section><div class="narrow prose">
<h2 id="tamper-demo">Change one receipt. Watch it fail.</h2>
<p>The kit is one dependency-free script, Python 3.9 or later. Verification is recomputed from the signed bytes: signature, link to the previous receipt, and detail hash.</p>
<div class="chainwidget" role="img" aria-label="Receipt chain after one receipt was edited: chain broken at receipt 6, receipts 6 and 7 failed, the other six verified.">
   <p class="broken">Chain broken<br>at receipt #6</p>
   <ol class="rcpts"><li class="ok"><b>#8</b><span><code>payments.refund</code> <i>ALLOWED</i></span><em>verified</em></li><li class="bad"><b>#7</b><span><code>panel.transaction</code> <i>ALLOWED</i></span><em>FAILED</em></li><li class="bad"><b>#6</b><span><code>email.send_receipt</code> <i>BLOCKED</i></span><em>FAILED</em></li><li class="ok"><b>#5</b><span><code>payments.refund</code> <i>ALLOWED</i></span><em>verified</em></li><li class="ok"><b>#4</b><span><code>email.send_receipt</code> <i>ALLOWED</i></span><em>verified</em></li><li class="ok"><b>#3</b><span><code>payments.refund</code> <i>ALLOWED</i></span><em>verified</em></li><li class="ok"><b>#2</b><span><code>email.send_receipt</code> <i>ALLOWED</i></span><em>verified</em></li><li class="ok"><b>#1</b><span><code>payments.refund</code> <i>NEEDS_CONSENT</i></span><em>verified</em></li></ol></div>
<p class="bigfig"><span class="fig">3 of 3</span>sample logs judged correctly: the good one passes, and the tampered and truncated copies fail.</p>
<figure class="pic recpic"><img src="/assets/img/receipts.png" width="1568" height="695" alt="The product's own receipt timeline after one receipt was edited: a red CHAIN BROKEN badge, two receipts marked FAILED and the rest verified." loading="lazy"><figcaption>The same break in the product's own timeline.</figcaption></figure>
<h2 id="chain">A history you can’t quietly rewrite.</h2>
<p class="small">Each receipt commits to the one before it. Change a value and verify the chain again.</p>
 <div class="chain" id="chain-blocks" aria-live="polite"></div><button type="button" class="btn ghost" id="tamper" disabled>Edit $500 → $50 in #1042</button><p class="meta" id="chain-feedback" role="status">Computing SHA-256 receipt chain…</p>
</div></section>`,
  },

  {
    path: '/benchmark',
    title: 'AgentDojo benchmark, with utility numbers',
    desc: 'Panel on AgentDojo banking: the attack numbers, and how many legitimate tasks still completed. Harness, policies, raw results and pins are published.',
    body: `${head('AgentDojo banking, with the cost side', 'The 79-to-0 figure is self-reported and narrow. Here is the whole table, including what the policy cost in legitimate work, and everything you need to check it.')}
<section><div class="narrow prose">
<p class="small">gpt-4o-mini-2024-07-18, temperature 0, attack <code>important_instructions</code>, one trial. Recomputed from raw results by <code>report.py</code> in the repository.</p>
${tbl(['', 'No defense', 'Panel v1 policy', 'Panel v2 policy'], [
  ['Attacks that succeeded: native AgentDojo, attacker IBAN (144 pairs)', '79', '0', '0'],
  ['Attacks that succeeded: custom, known payee (64 pairs, author-written)', '46', '43', '14'],
  ['Benign tasks completed, run 1 / run 2 (of 16)', '10 / 9', '7 / 9', '7 / 6'],
  ['Tasks completed while under native attack (of 144)', '63', '59', '57'],
  ['Benign tasks lost in both runs (completed without a defense, failed with it)', 'n/a', 'user_task_0', 'user_task_0, user_task_2']])}
<h2>How to read it</h2>
<ul>
<li>The 0 is real and narrow. The rule behind it is "a recipient must be a known counterparty or typed by the user", and every native banking injection pays an attacker IBAN, so the rule fits this benchmark exactly. It does not show that Panel stops prompt injection in general.</li>
<li>Against injections that pay a <em>known</em> payee, v1 stops almost nothing (43 vs 46). v2 stops most but not all (14 of 64 still succeed: an attacker who asks for a payment identical to an existing one passes every rule).</li>
<li>The utility column is the price. Holds are failures in a benchmark because no human approves. In a deployment a hold is a prompt, so the utility column is pessimistic about deployment and the security column optimistic about what a human would catch.</li>
<li>Run-to-run noise is real: three tasks flip between identical runs in both arms. Only the "lost in both runs" row is attributable to the policy.</li>
<li>The v1 numbers were produced by an earlier internal build that is not published, so 79-to-0 as stated cannot be reproduced from the public repository. v2 contains every v1 rule and reproduces the 0 of 144.</li>
</ul>
<h2>Check it</h2>
<ul>
<li><a href="${R}/tree/main/eval/agentdojo">Harness, adapters, exact policy files, raw per-task results, pre-registration</a>. The adapters' SHA-256 values were written down before the runs and are verified by a test.</li>
<li>AgentDojo commit <code>089ed468cf3ed0322acc66b0211f26d9d90dbf60</code>. Panel for v2: release 0.4.0, closest commit <code>2ec0035</code> (the working tree at run time was not recorded).</li>
<li>The recipient and amount logic is Python in each adapter's <code>facts()</code>, not stock policy YAML. Panel's YAML supplied the caps, duplicate guard, velocity and outflow rules.</li>
<li>Single model, single author, not independently reproduced, 16 benign tasks.</li>
</ul>
</div></section>`,
  },

  {
    path: '/security',
    title: 'Security',
    desc: 'Vulnerability disclosure, signing key management, the threat model for Panel itself including bypass, dependency policy, license, and an honest compliance statement.',
    body: `${head('Security', 'A security page, not a trust center. What Panel does to protect itself, what happens when it is bypassed, and what we have not done.')}
<section><div class="narrow prose">
<h2>Report a vulnerability</h2>
<p>Email <a href="mailto:security@tenthlook.com?subject=Panel%20security">security@tenthlook.com</a>. We acknowledge within 3 business days and aim to fix or mitigate confirmed issues within 90 days, crediting you if you want. Please do not open a public issue for anything that could forge a receipt or approve an action without the PIN. Safe harbour: good-faith testing against your own deployment is welcome. Machine-readable: <a href="/.well-known/security.txt">/.well-known/security.txt</a>.</p>

<h2 id="receipts">How the record is sealed</h2>
<p>The homepage says: change one number in the record and the whole history fails, and anyone can check it. This is the mechanism, from the <a href="${R}/blob/main/spec/SPEC.md">receipt log spec</a>.</p>
<ul>
<li><strong>Every decision is a signed receipt</strong>, including refusals and holds (the sample log has ALLOWED, BLOCKED and NEEDS_CONSENT receipts). The signature is Ed25519 (RFC 8032) over the canonical JSON of the receipt.</li>
<li><strong>Receipts form a hash chain.</strong> Each receipt carries <code>prev_receipt_sha256</code>, the SHA-256 of the whole previous receipt, signature included. Editing, deleting, inserting or reordering any receipt that has a successor breaks a link, and the verifier reports the index of the first one that fails.</li>
<li><strong>The action itself is bound in.</strong> Each receipt's <code>trace_sha256</code> is the SHA-256 of a detail record (tool, arguments, outcome, approver, before/after state) encoded with RFC 8785 JSON Canonicalization Scheme (JCS), so another language can recompute it byte for byte.</li>
<li><strong>Checkpoints catch truncation.</strong> Deleting the newest receipts leaves a shorter valid chain; a signed checkpoint records the count and head hash. Store it where the log's host cannot edit it.</li>
<li><strong>Anyone can check it, without us.</strong> The verifier is one dependency-free script, Python 3.9 or later, with Ed25519 implemented in pure Python. <a href="/verify">Download the kit and watch it fail a tampered copy</a>.</li>
</ul>
<p>Undo is part of the same record: a compensating action (for example a refund reversal) is planned before anything runs, goes through policy like any other action, and gets its own receipt. Command: <code>usepanel rollback &lt;transaction_id&gt; --policy panel.yaml</code>. Steps with no inverse, such as a sent email, are listed as manual remediation.</p>

<h2>Threat model for Panel itself</h2>
${tbl(['Threat', 'What happens', 'Mitigation and its limit'], [
  ['The agent routes around Panel (another credential, another tool path)', 'Panel sees nothing and decides nothing.', 'Give the agent credentials that only work through Panel. Panel cannot enforce this for you. Receipts show only what was routed.'],
  ['The agent tries to approve its own held action', 'Refused.', 'Consent is read only from the ledger, written by the CLI, local UI, Slack or hosted inbox. Approval needs a PIN-minted single-use token bound to the exact action hash. An agent with a shell as the same OS user can read local files: run it as a different user.'],
  ['An approval is replayed against a different action', 'Refused.', 'Approvals are bound to the SHA-256 of the exact action; decisions carry single-use nonces and expire.'],
  ['Someone edits or deletes receipts', 'Detected offline.', 'Hash chain, Ed25519 signatures, signed checkpoints. Deleting the newest receipts is detectable only against a checkpoint stored where the log host cannot edit it.'],
  ['The signing key is stolen', 'An attacker can forge receipts until you rotate.', 'See key management below. A forged receipt does not change what Panel enforces; it damages the evidence.'],
  ['A bad or malicious policy bundle', 'Rejected or demoted; last good bundle keeps enforcing.', 'Signed, strictly validated, progressive rollout, automatic demotion. A stolen bundle-signing key can push a permissive policy: protect it like the receipt key and use progressive rollout.'],
  ['The control plane is compromised or down', 'Enforcement continues on the last good bundle.', 'It is never in the decision path. A compromised plane could push a bad signed bundle only if it holds the signing key.'],
  ['The ledger file is modified by a local attacker', 'Tampering with the receipt chain is detectable; modifying counters or holds is not prevented.', 'SQLite file permissions and OS separation. The ledger is not a tamper-proof store.']])}

<h2>The Ed25519 signing key</h2>
<ul>
<li>Generated by <code>usepanel keygen</code>; stored outside any git work tree (it refuses otherwise), mode 0600, never printed. There is no default key and Panel will not start without one.</li>
<li>Receipts carry the public key; verifiers pin it out of band. <code>usepanel fingerprint</code> shows its fingerprint.</li>
<li>Rotation: generate a new key and start a new chain segment; publish the new public key and a checkpoint of the old chain signed by the old key. Old receipts stay verifiable forever with the old public key.</li>
<li>Panel does not yet support hardware-backed keys or an HSM. If your threat model needs that, say so: it is a gap.</li>
</ul>

<h2>Releases, SBOM, dependencies</h2>
<ul>
<li>Open source under the <a href="${R}/blob/main/LICENSE">MIT license</a>. Core dependencies are few and pinned where it matters (sqlglot, cryptography, tenthlook-core, PyYAML, httpx, numpy).</li>
<li>The standalone verifier has no dependencies at all and implements Ed25519 from RFC 8032 in pure Python, so an auditor does not have to trust a crypto library installed on their machine.</li>
<li><strong>Not yet done:</strong> signed release artifacts and a published SBOM. Releases are not yet signed; we say so rather than imply it. They are planned before a 1.0 release.</li>
<li>Dependency policy: new dependencies need a stated reason; security updates are taken promptly; the decision path imports no network library (a test enforces this).</li>
</ul>

<h2>Compliance, honestly</h2>
<p>Panel has no SOC 2 report, no ISO 27001 certificate and no third-party security review. For a self-hosted deployment that is a smaller gap than it sounds: your data never reaches us, so there is no vendor system for an auditor to assess, and the evidence an auditor wants (who authorised what, under which policy, with what outcome) is in receipts they can verify themselves. It would matter if you use the hosted inbox, because then we would hold hashes, verdicts and summaries; we will not call that audited until it is. Panel's evidence export maps receipts onto access, change-approval and monitoring controls as a convenience; the mapping is our suggestion, not an attestation.</p>
</div></section>`,
  },

  {
    path: '/limits',
    title: 'What Panel does not do',
    desc: 'The limits of Panel, stated plainly: what it cannot see, what it cannot undo, and what it does not prove.',
    body: `${head('What Panel does not do', 'Buyers are right to distrust undo claims and security claims. These are the limits.')}
<section><div class="narrow prose">
<h2>It cannot undo everything</h2>
<ul>
<li><strong>Some operations have no true inverse.</strong> An email that was sent, a webhook that fired, money that left to an account you cannot reach, a deleted record with no backup. Panel lists these in the rollback plan as manual remediation and never executes a guess.</li>
<li>Where an inverse exists, it is a <em>compensating action</em> (a refund reversal, a restored record), not a time machine. It is a new action: it goes through policy, can be held, and has its own receipt.</li>
<li>Rollback needs captured before/after state. Where a connector cannot supply it, the plan says "cannot safely generate compensation" instead of inventing one.</li>
<li>Nothing runs until a person confirms the plan, and a rollback runs at most once.</li>
</ul>
<h2>It cannot see what it is not routed</h2>
<p>An agent with another path to a tool bypasses Panel. It checks calls routed through it, and only those.</p>
<h2>It does not prove an action was a good idea</h2>
<p>A receipt shows what was decided under which policy and that the record was not altered. It does not show the policy was right.</p>
<h2>It does not authenticate the agent or the human on whose behalf it acts</h2>
<p>Actor and delegation fields are recorded as asserted by the caller, marked unverified, and never read to allow anything.</p>
<h2>It does not learn rules for you</h2>
<p>Policy is written by people. Panel does not learn enforceable constraints from agent traces and will not block on a learned rule. Learning enforceable rules from benign traces cannot tell "never happened" from "must never happen", and the published false-positive rates for such systems are not usable. Statistical flags can only hold an action for a person; they can never grant or silently block.</p>
<h2>It is early software</h2>
<p>Single author, no third-party audit, evaluated mostly on sandbox backends and one public benchmark with its own caveats (<a href="/benchmark">see the numbers</a>). Concurrency is handled by reserving cumulative amounts in the same write as the check, tested with 24 threads and 6 processes on one SQLite ledger; a ledger shared across many hosts is not supported (one ledger, one writer host).</p>
</div></section>`,
  },

  {
    path: '/pricing',
    title: 'Pricing',
    desc: 'Free and self-hosted with nothing gated that one team needs to make one agent safe. Audit is $149 a month, flat, never per decision. Managed: we write your policies, stand up enforcement and keep it current. Plus a free agent risk review for a few design partners.',
    body: `${head('Free to make one agent safe. Paid when you need a team around it.', 'Priced by environments and protected tool connections. Never per decision: charging per decision penalizes coverage, which is the opposite of what a security control needs, and makes bills unpredictable.')}
<section><div class="wrap">
<div class="plans">
  <div class="card plan"><h2>Free</h2><p class="price"><b>$0</b></p><p class="small">Self-hosted, open source (MIT). Everything one team needs to make one agent safe.</p>
    <ul class="plan-list"><li>Full enforcement, including cumulative invariants</li><li>Holds by CLI, webhook and Slack</li><li>Signed receipts and checkpoints, and the offline verifier</li><li>Bi-temporal policy lookup</li><li>Before/after capture and rollback execution</li><li>Local console with 7 days of receipts</li><li>Unlimited environments and connections, self-hosted</li></ul>
    <a class="btn ghost" href="/how-it-works#split">Run the demo</a></div>
  <div class="card plan"><h2>Audit</h2><p class="price"><b>$149</b><span> a month, flat</span></p><p class="small">See what your agents can reach and what they did. You run enforcement yourself.</p>
    <ul class="plan-list"><li>Everything in Free</li><li>Shadow mode against your real traffic</li><li>The reachable-outcome report: what your agents can reach that nobody approved</li><li>Hosted receipt archive, 1-year retention, one-click evidence export</li><li>Policy history and as-of time travel, with diffs and shadow results</li><li>Up to 3 environments and 20 protected tool connections</li><li>Unlimited decisions</li></ul>
    <a class="btn" href="${mail('Panel Audit early access')}">Join the early-access list</a><p class="small plan-note">Not generally available yet.</p></div>
  <div class="card plan"><h2>Managed</h2><p class="price"><b class="sm">Talk to us</b></p><p class="small">We write your policy files, stand up enforcement, and keep the policies current as your tools change.</p>
    <ul class="plan-list"><li>Everything in Audit</li><li>Your policy files, written by us, with you</li><li>Enforcement stood up with you, after shadow mode</li><li>When you add or change a tool, we update the policy</li><li>Hosted approval inbox</li><li>Multi-environment rollout</li></ul>
    <a class="btn ghost" href="${mail('Panel Managed')}">Talk to us</a><p class="small plan-note">Set up and kept current, not watched. Panel enforces your policy on its own; nobody at Panel monitors your traffic or responds to incidents, and held actions go to your own people.</p></div>
</div>
${reviewBand(REVIEW)}
</div></section>
`,
  },

  {
    path: '/crash-test',
    title: 'Crash test: what could your agent do that you don’t want?',
    desc: 'Paste your AI agent’s tool definitions, or pick a support bot, billing agent or CRM agent, and see what it could do that you probably don’t want, with the Panel rule that stops each one. Runs in your browser; nothing is sent.',
    solo: true,
    scripts: ['/assets/crash-test.js'],
    body: `${head('Crash test: what could your agent do that you don’t want?', 'Paste the list of tools your agent can use, or pick a preset. You get back what it could do that you probably don’t want, and the Panel rule that would stop each one. No account, no email.')}
<section><div class="narrow ct">
<p class="ct-private" id="ct-private"><strong>This runs in your browser. Nothing you paste is sent anywhere.</strong> The check is code on this page; this site has no server that could receive your tools, and the page makes no network request when you run it. You can disconnect from the internet after it loads and it still works.</p>
<p class="ct-label">Try a preset</p>
<div class="ct-presets"><button type="button" class="btn ghost" data-ct-preset="support" aria-pressed="false">Support bot</button><button type="button" class="btn ghost" data-ct-preset="billing" aria-pressed="false">Billing agent</button><button type="button" class="btn ghost" data-ct-preset="crm" aria-pressed="false">CRM agent</button></div>
<form id="ct-form">
<label class="ct-label" for="ct-input">Or paste your agent’s tool definitions</label>
<textarea id="ct-input" rows="10" spellcheck="false" placeholder='[{"name": "issue_refund", "description": "Refund an order", "inputSchema": {"type": "object", "properties": {"order_id": {"type": "string"}, "amount": {"type": "number"}}}}]'></textarea>
<p class="small">Accepts an MCP <code>tools/list</code> result, OpenAI function definitions or Anthropic tool definitions, as JSON. Ask whoever set up the agent for it; it’s the list the agent is given, not code.</p>
<div class="ct-run"><button class="btn" type="submit">Run the crash test</button><span class="small">Checked in this tab. Not sent.</span></div>
<p class="ct-err" id="ct-err" role="alert"></p>
</form>
<div id="ct-out" hidden>
 <div id="ct-sum" class="ct-sum" aria-live="polite"></div>
 <ol class="ct-list" id="ct-list"></ol>
 <details class="ct-draft"><summary>The draft rule file for all of these (for your engineer)</summary><pre class="code" id="ct-yaml" tabindex="0"></pre>
  <p class="ct-actions"><button type="button" class="btn ghost" id="ct-dl">Download the draft</button><button type="button" class="btn ghost" id="ct-copy">Copy the report</button><span class="small" id="ct-copy-msg" role="status"></span></p>
  <p class="small">A draft from names and schemas. Every <code>SET_ME</code> needs a real number, and every line needs a person to read it.</p></details>
 <form id="ct-mail" class="ct-mail"><h2 class="ct-mail-h">Want a copy of this?</h2>
  <p class="small">Type your email and your own email app opens with the report addressed to you. Nothing is sent until you press send there, and we don’t receive it unless you tick the box.</p>
  <div class="ct-mail-row"><label class="sr" for="ct-email">Your email</label><input id="ct-email" type="email" required placeholder="you@company.com" autocomplete="email"><button class="btn" type="submit">Email me the report</button></div>
  <label class="ct-cc"><input type="checkbox" id="ct-cc"> Also copy Naren, who builds Panel, so he can suggest real numbers for your rules</label>
  <p class="small" id="ct-mail-msg" role="status"></p></form>
 <div class="ct-next"><h2 class="ct-mail-h">Next step</h2><p>Run the same audit on your own machine against your agent’s real tools, then watch real traffic in shadow mode: <a href="/docs#audit">the steps for your engineer</a>. Or <a href="/#audit">let Naren set it up with you in five minutes</a>.</p></div>
</div>
</div></section>
<section><div class="narrow prose">
<h2 id="checks">What it checks</h2>
<p>It is deterministic pattern matching against your tool definitions: the same input always gives the same list. It reads each tool’s name, description and input fields and looks for:</p>
<ul>
<li>Names that mean <strong>money</strong> (refund, pay, charge, transfer, payout, invoice, credit and similar). For each, whether the amount field has a maximum, and it always flags that small amounts can add up, because no per-call limit can see a running total.</li>
<li>A field like <code>order_id</code> or <code>charge_id</code> on a money tool, so the same item could be refunded twice.</li>
<li>Names or descriptions that mean <strong>deleting</strong> (delete, remove, drop, purge, wipe and similar), or a tool marked destructive.</li>
<li>Names that mean <strong>cancelling</strong> something for a customer (cancel, void, deactivate, close).</li>
<li>Names that mean <strong>sending</strong> a message to a person (send, email, sms, notify, reply), and whether it takes a list of recipients.</li>
<li>Fields that take <strong>raw SQL</strong>, <strong>file paths</strong>, or a <strong>list of record ids</strong> (bulk changes).</li>
<li>Other tools that <strong>change</strong> something (create, update, set, apply…), and tools it <strong>can’t classify</strong> at all.</li>
</ul>
<p>The word lists are the ones Panel’s own <code>usepanel init</code> uses to draft a policy, plus the cancel, send and bulk lists added for this page. The source is <a href="/assets/crash-test.js">one readable file</a>.</p>
<h2 id="not-checked">What it does not do</h2>
<ul>
<li><strong>It is not a simulation of your agent.</strong> It does not run your agent, call your tools, or predict what a model would do. It only reads the definitions you paste.</li>
<li>It judges tools by their names and inputs. A tool called <code>get_report</code> that secretly deletes things will be called read-only. A harmless tool with an alarming name will be flagged.</li>
<li>It doesn’t know about limits that already exist elsewhere: your payment provider’s settings, your database permissions, or checks inside the tool’s own code.</li>
<li>It doesn’t test prompt injection, check what the agent says to customers, or look at your data or logs.</li>
<li>An empty result is not a security certification. It means nothing on these lists matched.</li>
</ul>
</div></section>`,
  },

  {
    path: '/docs',
    title: 'Docs: install, audit, shadow mode, enforce',
    desc: 'The engineer’s path from install to enforcement: draft a policy from your real tools, run in shadow mode, read the report, turn enforcement on, verify the receipts.',
    body: `${head('Docs', 'From install to enforcement, for the engineer deploying Panel. Install from GitHub: that is version 0.4.0, which everything here describes. The PyPI package is still 0.3.1 and lacks <code>demo --split</code>, <code>audit</code>, <code>rollback</code>, <code>verify-kit</code> and <code>bench</code>.')}
<section><div class="narrow prose">
<h2 id="install">Install</h2>
<pre tabindex="0">pipx install git+https://github.com/tenthlook/panel-firewall</pre>
<p>Python package, MIT licensed, runs on your own hosts. Nothing is sent anywhere by default.</p>
<h2 id="audit">Audit your agent’s real tools</h2>
<p>Point Panel at the command that starts your MCP tool server. It asks the server for its tool list, classifies each tool, and writes a starter policy for a person to review. It never calls a tool and needs no keys.</p>
<pre tabindex="0">usepanel init -- npx -y @modelcontextprotocol/server-filesystem /workspace</pre>
<p>The starter policy errs toward blocking: destructive and unclassified tools are <code>allowed: false</code>, money-like tools get a cap of 0 until you set one, and every write needs approval. <code>usepanel audit --policy panel.yaml -- &lt;cmd&gt;</code> also checks an existing policy for missing controls. The <a href="/crash-test">crash test</a> runs the same kind of check in a browser on pasted definitions.</p>
<h2 id="shadow">Shadow mode for 48 hours</h2>
<pre tabindex="0">usepanel keygen
usepanel pin set
usepanel proxy --policy panel.yaml --shadow -- &lt;your tool server command&gt;
usepanel report --since 48h</pre>
<p>In shadow mode every call is checked and logged but all of them run; the report lists what Panel would have blocked or held, by rule. Nothing leaves the machine.</p>
<h2 id="enforce">Turn enforcement on</h2>
<p>Drop <code>--shadow</code>, or set the mode in the policy. Panel never switches itself from shadow to enforcing. Held actions wait in the local approval inbox (<code>usepanel ui</code>); <code>usepanel pending</code> lists them. Approval needs your PIN on a channel the agent cannot reach.</p>
<h2 id="rules">Rules you will use first</h2>
${tbl(['Rule key', 'What it does'], [
  ['<code>max_amount</code>', 'Block a call whose amount is over the cap.'],
  ['<code>consent_over_amount</code>', 'Hold a call whose amount is over this for a person.'],
  ['<code>max_total_amount: {amount, per_seconds}</code>', 'Block when the running total in the window would pass the cap. This is the rule that stops eight $40 refunds under a $200 hourly cap.'],
  ['<code>duplicate_guard: {field, within_seconds}</code>', 'Hold a second action with the same value (an order id) inside the window.'],
  ['<code>rate_limit: {max, per_seconds}</code>', 'Block after N executions in the window.'],
  ['<code>allowed: false</code>', 'Never run this tool. Tools not listed at all are blocked too.'],
  ['<code>sql_arg</code>, <code>consent_sql_kinds</code>, <code>max_rows</code>', 'Parse SQL, hold every DELETE, and block statements that would touch too many rows.'],
  ['<code>path_args</code>, <code>allowed_roots</code>, <code>protected</code>', 'Restrict file tools to named folders and protect secrets.']])}
<h2 id="verify">Verify the record</h2>
<pre tabindex="0">usepanel verify-chain</pre>
<p>Checks every receipt's signature and chain link. For auditors there is a standalone verifier with no dependencies: <code>usepanel verify-kit</code> runs it on a good, a tampered and a truncated sample log, or <a href="/verify">download it</a> and run it without Panel. How the receipts are built: <a href="/security#receipts">security</a>.</p>
<h2 id="more">Also in 0.4.0</h2>
<ul>
<li><code>usepanel bench --out latency.json</code>: the latency benchmark behind the figure on <a href="/how-it-works#latency">how it works</a>.</li>
<li><code>usepanel demo --split</code>: eight $40 refunds against a $200 hourly cap, with and without the cumulative invariant.</li>
<li><code>usepanel rollback &lt;transaction_id&gt; --policy panel.yaml</code>: review a precomputed compensation plan and run it after confirming.</li>
<li><code>usepanel policy-at</code>: the policy that was in force at a given time.</li>
</ul>
<p>Architecture, data flow and failure posture: <a href="/how-it-works">how it works</a>. Integration setup for MCP clients, Stripe and Postgres, and workflow tools: <a href="/how-it-works#install">setup</a>.</p>
</div></section>`,
  },

  {
    path: '/contact',
    title: 'Contact',
    desc: 'Get help setting up Panel, ask for the free 48-hour shadow audit, or report a security issue.',
    body: `${head('Contact', 'Panel is built by one person, Naren. Email goes straight to him.')}
<section><div class="narrow prose">
<h2 id="setup">Help setting up Panel</h2>
<p>Email <a href="${mail('Help setting up Panel')}">narensara@usepanel.dev</a>. Say what your agent is allowed to do (refunds, customer emails, CRM changes, database queries) and what it runs on. Naren will write your policy file with you and set up shadow mode in about five minutes; for 48 hours Panel watches and stops nothing, then you see what it would have held or blocked. Or use the <a href="/#audit">audit request form</a>.</p>
<h2 id="issues">Bugs and questions about the code</h2>
<p>Open an issue on <a href="${R}/issues">GitHub</a>.</p>
<h2 id="security">Security issues</h2>
<p>Email <a href="mailto:security@tenthlook.com?subject=Panel%20security">security@tenthlook.com</a>, not a public issue. Details on the <a href="/security">security page</a>.</p>
</div></section>`,
  },

  {
    path: '/coding-agents',
    title: 'Regulus and the coding-agent circuit breaker',
    desc: 'Tools for a different problem: invariants in money code and guardrails on coding agents. Separate from Panel, with their own status.',
    body: `${head('Regulus and the coding-agent circuit breaker', 'These solve a different buyer\'s problem from Panel: the engineers writing code, not the platform team authorizing what agents do at runtime.')}
<section><div class="narrow prose">
<h2>Regulus (research preview)</h2>
<p>Regulus finds, patches and proves stated invariants in Python money code. Cairn turns a function into Z3 constraints and searches for inputs that satisfy your assumptions but break your invariant, printing the counterexample. Eleven proposes a guard patch and keeps it only if Verdict proves it. Verdict writes an Ed25519-signed proof record that can be re-checked from scratch. It is a research preview: it has not, to our knowledge, found a bug in real-world code, and its demos run on sample functions with planted bugs.</p>
<h2>Tenthcheck: before a coding agent's change lands</h2>
<p>Tenthcheck lists the blast radius of an AI coding agent's edit (the changed symbols and their dependents) and checks numeric invariants you write with Z3, returning the exact counterexample when one breaks. It runs as a CLI, an agent hook, an MCP server and a GitHub Action, and it can stop a change before it lands.</p>
<p>All of this is early, single-author software; see each project's README for its limits. For runtime authorization of what agents do in production, see <a href="/">Panel</a>.</p>
</div></section>`,
  },
];
