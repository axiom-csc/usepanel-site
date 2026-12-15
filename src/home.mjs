export const home = `
<section class="hero-band" id="how-it-works">
  <h1 class="hero-h1">Your agents can<br>move money.</h1>
  <div class="hero-copy">
    <p class="lede">Panel decides before they act, proves every decision, and undoes what gets through.</p>
    <div class="install-command" data-developer><code>$ pipx install panel-firewall</code><button type="button" data-copy="pipx install panel-firewall">Copy</button></div>
    <div class="hero-actions"><a class="btn" href="#split">See the attack it stops ↓</a><a class="text-link" href="/how-it-works">Read the architecture</a></div>
    <p class="telemetry"><span class="status-dot"></span> 1,099 tests passing, 7 skipped <span>·</span> <span class="mono">1.15 ms p50, 3.1 ms p95</span> <span>·</span> <a href="/how-it-works#latency">method</a></p>
  </div>
  <div class="hero-product" id="demo">
    <div class="console-top"><span>POLICY WORKSPACE</span><span class="mono">sandbox / local</span></div>
    <div class="rule-builder">
      <label for="rule-input">Tell Panel a rule in plain English</label>
      <form id="rule-form" class="input-row"><input id="rule-input" value="Hold any refund over $50" required maxlength="180"><button class="btn" type="submit">Apply rule</button></form>
      <div class="chips" aria-label="Example rules">
        <button type="button" data-preset="0" aria-pressed="true">Hold any refund over $50</button><button type="button" data-preset="1" aria-pressed="false">Block 7×$40 split refunds</button><button type="button" data-preset="2" aria-pressed="false">Hold service quotes over $300</button><button type="button" data-preset="3" aria-pressed="false">Never delete customer records</button>
      </div>
      <p id="rule-feedback" class="small" role="status">Rule active. Refunds above $50 require human approval.</p>
      <pre class="code policy-preview" data-developer id="policy-preview">refunds.create:
  above: 50
  decision: needs_consent
unlisted_tools: block</pre>
    </div>
    <div class="approval-card">
      <div class="between"><span class="badge ask" id="decision-status">Held</span><span class="mono meta" id="decision-time">awaiting co-signature</span></div>
      <h2 id="action-title">Refund $500.00</h2><p class="small" id="action-meta">Support agent · order #1042</p>
      <div class="state-line"><span id="balance-label">Proposed balance</span><span class="mono" id="balance-preview">$1,200.00 → $700.00</span></div>
      <p class="decision-reason" id="decision-reason">Over the $50 limit. Nothing runs until you approve.</p>
      <div class="approval-actions"><button class="btn" id="approve" type="button">Approve</button><button class="btn ghost" id="deny" type="button">Deny</button><button class="text-button" id="reset-decision" type="button">Reset</button></div>
      <p id="decision-message" class="small" role="status"></p>
      <details class="receipt" id="receipt" hidden><summary id="receipt-label">View signed receipt</summary><pre class="code" id="receipt-json"></pre></details>
    </div>
    <div class="console-foot"><span class="mono">agent → panel → tool</span><span>Fail closed. Every time.</span></div>
  </div>
</section>
<h2 class="strip-h">Figures you can reproduce from the public repository</h2>
<div class="proof-strip" aria-label="Figures you can reproduce from the public repository">
 <div><b>5 of 8</b><span>PARALLEL $40 REFUNDS ADMITTED</span><p>$200/hour cap. <code>usepanel demo --split</code></p></div>
 <div><b>1.15 ms</b><span>P50 · 3.1 MS P95 PER DECISION</span><p>Check, ledger write, Ed25519 receipt. <a href="/how-it-works#latency">Method</a></p></div>
 <div><b>1,099</b><span>TESTS PASSING, 7 SKIPPED</span><p>Including 24-thread and 6-process races</p></div>
 <div><b>3 of 3</b><span>SAMPLE LOGS VERIFIED CORRECTLY</span><p>Good passes; tampered and truncated fail. <a href="/verify">Run it</a></p></div>
</div>
<section class="band split-band" id="split">
 <div class="section-head"><div><h2>Eight refunds, each one legal. Together, a breach.</h2></div><p>Per-call authorization cannot see it. A cumulative invariant, reserved in the same write as the check, can.</p></div>
 <figure class="pic wide"><svg viewBox="0 0 960 270" role="img" aria-labelledby="splitsvg-t" class="splitsvg"><title id="splitsvg-t">Eight $40 refunds against a $200 cap: the first five are admitted, the last three are refused.</title>
  <line x1="30" y1="110" x2="930" y2="110" class="cap"/><text x="30" y="98" class="lbl">$200 hourly cap</text>
  ${[0,1,2,3,4,5,6,7].map((i)=>`<g><rect x="${40+i*112}" y="${230-(i+1)*24}" width="92" height="${(i+1)*24}" class="${i<5?'ok':'no'}"/><text x="${86+i*112}" y="248" class="n" text-anchor="middle">${i<5?'admitted':'refused'}</text><text x="${86+i*112}" y="${226-(i+1)*24}" class="v" text-anchor="middle">$${(i+1)*40}</text></g>`).join('')}
 </svg><figcaption>Refunds 1 to 5 reach $200 and are admitted. Refunds 6 to 8 would breach it and are refused at the moment of the check. Part 1 of the demo shows the same eight with no cumulative rule: all eight pass, $320 out.</figcaption></figure>
 <figure class="pic term"><pre tabindex="0">$ pipx run panel-firewall demo --split
  result: 8 executed, 0 refused   money out: $320   (cap $200)     per-call checks only
  result: 5 executed, 3 refused   money out: $200   (cap $200)     cumulative invariant
    refusal: cumulative 240 in 3600s would exceed 200
  UNDO        8 x payments.refund -> payments.reverse_refund
  NO INVERSE  8 x email.send_receipt   manual remediation required</pre><figcaption>Real output of <code>usepanel demo --split</code>. No account, no network, a temporary key and ledger.</figcaption></figure>
</section>
<section class="band" id="inbox">
 <div class="section-head"><div><h2>A person decides with the consequence in front of them.</h2></div><p>Exact arguments, the running total against the limit, who is asking and for whom, whether it can be undone, and when it expires. Approve and Deny cost the same.</p></div>
 <figure class="pic"><img src="/assets/img/inbox.png" width="1512" height="804" alt="The Panel approval inbox showing a held payments.refund of 60: the rule that fired, the agent and delegating human, the exact arguments, a bar showing 120 already used plus this 60 of a 200 limit, and a Can be compensated badge with the compensating action." loading="lazy"><figcaption>The local approval inbox, as it is. Screenshot of a held $60 refund.</figcaption></figure>
</section>
<section class="band" id="verify">
 <div class="section-head"><div><h2>Verify it yourself. Change one receipt and watch it fail.</h2></div><p>A dependency-free script, Python 3.9 or later. <a class="text-link" href="/verify">Download the kit</a></p></div>
 <figure class="pic"><img src="/assets/img/receipts.png" width="1568" height="695" alt="The receipt timeline after one receipt was altered: a red badge reads Chain broken at receipt 6, two receipts show FAILED and the rest verified." loading="lazy"><figcaption>The receipt timeline after one stored receipt was edited. Verification is recomputed from the signed bytes.</figcaption></figure>
</section>
<section class="band" id="recover">
 <div class="section-head"><div><h2>Recovery is a plan you can read, with the limits stated.</h2></div><p>Refunds can be compensated. Sent emails cannot be unsent, and Panel lists them as manual remediation instead of pretending.</p></div>
 <figure class="pic"><img src="/assets/img/rollback.png" width="1568" height="670" alt="A rollback plan preview: three payments.refund steps marked compensatable with their reverse_refund actions, and three email.send_receipt steps marked irreversible, manual remediation required." loading="lazy"><figcaption>A rollback plan preview. Nothing runs from this page; it is run with a confirmed command.</figcaption></figure>
</section>
<section class="band" id="assurance">
 <div class="section-head"><div><h2>From permission to proof.</h2></div><p>One policy boundary. Four layers of assurance.<br>Inspect the mechanics behind every action.</p></div>
 <div class="inspector"><div class="inspector-tabs" role="tablist" aria-label="Assurance layers" aria-orientation="vertical">
  <button id="layer-0" role="tab" aria-selected="true" aria-controls="inspector-panel" tabindex="0" data-layer="0"><span>Counterfactual state diffs<small>& Ed25519 receipts</small></span></button>
  <button id="layer-1" role="tab" aria-selected="false" aria-controls="inspector-panel" tabindex="-1" data-layer="1"><span>Multi-step transaction<small>assurance</small></span></button>
  <button id="layer-2" role="tab" aria-selected="false" aria-controls="inspector-panel" tabindex="-1" data-layer="2"><span>Compensating rollback<small>in one command</small></span></button>
  <button id="layer-3" role="tab" aria-selected="false" aria-controls="inspector-panel" tabindex="-1" data-layer="3"><span>Policy discovery<small>& pre-prod simulation</small></span></button>
 </div><div id="inspector-panel" role="tabpanel" aria-labelledby="layer-0" tabindex="0"></div></div>
</section>
<section class="engineering-band" aria-label="Performance and receipt integrity">
 <div class="engineering-panel" id="latency"><div class="between"><h2>The cost of certainty.</h2><b class="mono latency-number">1.15 ms p50<small>3.1 ms p95</small></b></div><p class="small">Engine overhead per decision. No model in the decision path.</p>
<p class="meta">1,000 allowed calls to a fake connector, file-backed ledger, Apple M4, Python 3.11, 50 warm-up calls discarded. Excludes network, model and tool time. <a href="/how-it-works#latency">Full method</a>.</p>
 </div>
 <div class="engineering-panel" id="chain"><h2>A history you can’t quietly rewrite.</h2><p class="small">Each receipt commits to the one before it. Change a value and verify the chain again.</p>
 <div class="chain" id="chain-blocks" aria-live="polite"></div><button type="button" class="btn ghost" id="tamper" disabled>Edit $500 → $50 in #1042</button><p class="meta" id="chain-feedback" role="status">Computing SHA-256 receipt chain…</p>
 </div>
</section>
<section class="band" id="install"><div class="section-head"><div><h2>At the boundary. Out of the way.</h2></div><p>Keep your agent and your tools.<br>Put Panel between them.</p></div>
 <div class="setup-card"><div class="setup-tabs" role="tablist" aria-label="Integration setup">
 <button id="setup-0" role="tab" aria-selected="true" aria-controls="setup-panel" data-setup="0">Claude Desktop / Cursor</button><button id="setup-1" role="tab" aria-selected="false" aria-controls="setup-panel" tabindex="-1" data-setup="1">Stripe & Postgres</button><button id="setup-2" role="tab" aria-selected="false" aria-controls="setup-panel" tabindex="-1" data-setup="2">n8n / Make / GoHighLevel</button></div><div id="setup-panel" role="tabpanel" aria-labelledby="setup-0" tabindex="0"></div></div>
</section>
<section class="audit-band" id="evals"><div class="audit-copy"><h2>Read the results.<br>Especially the limits.</h2><p>Approval-required actions that ran with no human fell from 39 to 0 in 45 gpt-4.1 sandbox runs. On AgentDojo banking the policy stops every injection that pays an unknown payee, and still lets 14 of 64 known-payee injections through; benign tasks completed fell from 10 and 9 to 7 and 6. <a href="/benchmark">The full table, with the cost side</a>.</p><p class="small">Sandbox backends. One author. Small samples. AgentDojo banking is evaluated separately: results depend on the policy, attack class, and the cost of holding legitimate actions.</p><a class="text-link" href="/evals">Open the benchmark report →</a><p class="small personal-note">Operating autonomous workflows? Email <a href="mailto:narensara@usepanel.dev">narensara@usepanel.dev</a> — I’ll write your policy file and set up Shadow Mode with you in 5 minutes.</p></div>
 <form id="audit-form" class="audit-card"><span class="badge ask">Shadow mode</span><h3>Run a Free 48-Hour Shadow Audit</h3><p class="small">See what Panel would hold or block before you enforce a policy. Your workflow keeps running.</p><label for="audit-email">Work email</label><input id="audit-email" type="email" name="email" placeholder="you@company.com" autocomplete="email" required><label for="audit-stack">Your stack</label><select id="audit-stack" name="stack"><option>MCP / Python</option><option>Stripe / Shopify</option><option>Postgres / SQL</option><option>n8n / GoHighLevel Agency</option></select><button class="btn" type="submit">Start Audit →</button><p class="meta" id="audit-feedback" role="status">Opens an email request. No credentials needed.</p></form>
</section>`;
