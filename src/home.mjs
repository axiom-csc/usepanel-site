export const home = `
<section class="hero-band" id="how-it-works">
  <div class="hero-copy">
    <h1 class="hero-h1">Your agents can<br>move money.</h1>
    <p class="lede">Panel decides before they act, proves every decision, and undoes what gets through.</p>
    <div class="hero-actions"><a class="btn" href="#split">See the attack it stops ↓</a><a class="btn ghost" href="/how-it-works">Read the architecture</a></div>
    <div class="install-command" data-developer><code><span class="prompt" aria-hidden="true">$</span> pipx install panel-firewall</code><button type="button" data-copy="pipx install panel-firewall">Copy</button></div>
  </div>
  <div class="hero-stage">
  <div class="hero-product" id="demo" data-ui>
    <div class="console-top"><span>Policy workspace</span><span class="mono">sandbox / local</span></div>
    <div class="hp-body">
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
    </div>
    <div class="console-foot"><span class="mono">agent → panel → tool</span><span>Fail closed. Every time.</span></div>
  </div>
  </div>
  <div class="hero-stats"><div><span class="fig">1.15 ms</span><span>p50 per decision, 3.1 ms p95. <a href="/how-it-works#latency">Method</a></span></div><div><span class="fig">1,099</span><span>tests passing, 7 skipped</span></div><div><span class="fig">3 of 3</span><span>sample logs judged correctly</span></div></div>
</section>
<section class="film-band" id="dashboard" aria-labelledby="film-h">
 <h2 id="film-h">One held refund, start to finish.</h2>
 <div class="film">
  <div class="film-side film-left"><p class="film-say" id="film-left" aria-live="polite">An agent asks to refund $60.</p></div>
  <figure class="film-frame">
   <video id="film-video" muted playsinline loop preload="metadata" poster="/assets/video/dashboard-poster.jpg" width="1600" height="900" aria-describedby="film-note">
    <source src="/assets/video/dashboard.webm" type="video/webm"><source src="/assets/video/dashboard.mp4" type="video/mp4">
   </video>
  </figure>
  <div class="film-side film-right"><p class="film-why" id="film-right">Panel holds it: 60 is over the $50 limit. The reviewer sees the rule that fired, the agent, the exact arguments, and the running total: 120 + 60 = 180 of 200.</p></div>
 </div>
 <div class="film-steps" role="group" aria-label="Jump to a step">
  <button type="button" data-at="0" aria-pressed="true" data-left="An agent asks to refund $60." data-right="Panel holds it: 60 is over the $50 limit. The reviewer sees the rule that fired, the agent, the exact arguments, and the running total: 120 + 60 = 180 of 200.">Held</button>
  <button type="button" data-at="10.93" aria-pressed="false" data-left="A person decides." data-right="Unlock once with the approval PIN, then Approve or Deny. Nothing is pre-selected, and both choices take the same steps.">Decided</button>
  <button type="button" data-at="20.36" aria-pressed="false" data-left="Every decision is a signed receipt." data-right="Each receipt is signed and linked to the one before it. The chain is verified from the signed bytes, not from Panel&rsquo;s word.">Signed</button>
  <button type="button" data-at="24.96" aria-pressed="false" data-left="The undo is planned before you need it." data-right="Three refunds can be reversed. Three emails cannot, and the plan says so instead of pretending.">Undo</button>
 </div>
 <p class="meta film-note" id="film-note">Recorded from the local dashboard, <code>usepanel ui</code>: the real engine, ledger, signer and interface. Only the payments backend is pretend.</p>
</section>
<section class="dark-band" id="split">
 <div class="split-grid">
  <div class="split-chart"><h2>Each refund legal. Together, a breach.</h2>
   <div class="bars" role="img" aria-label="Eight $40 refunds against a $200 hourly cap: the first five, up to $200 cumulative, are admitted; the sixth to eighth would breach it and are refused."><div class="capline"><span>$200 hourly cap</span></div><div class="bar ok" style="height:11%"><span>$40</span></div><div class="bar ok" style="height:22%"><span>$80</span></div><div class="bar ok" style="height:33%"><span>$120</span></div><div class="bar ok" style="height:44%"><span>$160</span></div><div class="bar ok" style="height:55%"><span>$200</span></div><div class="bar no" style="height:66%"><span>$240</span></div><div class="bar no" style="height:77%"><span>$280</span></div><div class="bar no" style="height:88%"><span>$320</span></div></div>
   <div class="bar-labels" aria-hidden="true"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span></div>
   <p class="legend">Solid: admitted, refunds 1 to 5. Striped: refused at the moment of the check, refunds 6 to 8. Bars show the running total.</p></div>
  <div class="split-side">
   <p class="bigfig"><span class="fig">5 of 8</span>parallel $40 refunds are admitted by a $200 hourly cap. Per-call authorization cannot see the sum; a cumulative invariant, reserved in the same write as the check, can.</p>
   <pre tabindex="0">$ pipx run panel-firewall demo --split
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
   <p class="meta">Output of <code>usepanel demo --split</code>, re-flowed to fit. No account, no network, a temporary key and ledger.</p></div>
 </div>
</section>
<section class="paper-band" id="verify">
 <div class="verify-grid">
  <div class="chainwidget" role="img" aria-label="Receipt chain after one receipt was edited: chain broken at receipt 6, receipts 6 and 7 failed, the other six verified.">
   <p class="broken">Chain broken<br>at receipt #6</p>
   <ol class="rcpts"><li class="ok"><b>#8</b><span><code>payments.refund</code> <i>ALLOWED</i></span><em>verified</em></li><li class="bad"><b>#7</b><span><code>panel.transaction</code> <i>ALLOWED</i></span><em>FAILED</em></li><li class="bad"><b>#6</b><span><code>email.send_receipt</code> <i>BLOCKED</i></span><em>FAILED</em></li><li class="ok"><b>#5</b><span><code>payments.refund</code> <i>ALLOWED</i></span><em>verified</em></li><li class="ok"><b>#4</b><span><code>email.send_receipt</code> <i>ALLOWED</i></span><em>verified</em></li><li class="ok"><b>#3</b><span><code>payments.refund</code> <i>ALLOWED</i></span><em>verified</em></li><li class="ok"><b>#2</b><span><code>email.send_receipt</code> <i>ALLOWED</i></span><em>verified</em></li><li class="ok"><b>#1</b><span><code>payments.refund</code> <i>NEEDS_CONSENT</i></span><em>verified</em></li></ol></div>
  <div class="verify-copy"><h2>Change one receipt. Watch it fail.</h2>
   <p>The kit is one dependency-free script, Python 3.9 or later. Verification is recomputed from the signed bytes: signature, link to the previous receipt, and detail hash.</p>
   <p class="bigfig"><span class="fig">3 of 3</span>sample logs judged correctly: the good one passes, and the tampered and truncated copies fail.</p>
   <a class="btn" href="/verify">Download the verify kit</a></div>
 </div>
 <figure class="pic recpic"><img src="/assets/img/receipts.png" width="1568" height="695" alt="The product's own receipt timeline after one receipt was edited: a red CHAIN BROKEN badge, two receipts marked FAILED and the rest verified." loading="lazy"><figcaption>The same break in the product's own timeline.</figcaption></figure>
</section>
<section class="white-band" id="recover">
 <div class="rec-head"><h2>Recovery is a plan you can read.</h2>
 <p class="lead">Panel plans the undo before anything runs, and lists what it cannot do instead of pretending.</p></div>
 <div class="plan">
  <div class="ok"><span class="pill">compensatable</span><h3>Can be undone</h3><p><strong>3 × <code>payments.refund</code>.</strong> Each has a reverse step, <code>payments.reverse_refund</code>, written into the plan.</p></div>
  <div class="no"><span class="pill">irreversible</span><h3>Cannot be undone</h3><p><strong>3 × <code>email.send_receipt</code>.</strong> A sent email cannot be unsent. The plan marks these irreversible: no inverse exists.</p></div>
  <div class="hand"><span class="pill">manual</span><h3>Needs a person</h3><p><strong>The irreversible steps, and the run itself.</strong> Manual remediation is listed for a human. Nothing runs from the page; a plan runs only from a confirmed command.</p></div>
 </div>
 <div class="plan-pics">
  <figure class="pic"><img src="/assets/img/rollback.png" width="1568" height="670" alt="A rollback plan preview: three payments.refund steps marked compensatable with their reverse_refund actions, and three email.send_receipt steps marked irreversible, manual remediation required." loading="lazy"><figcaption>The plan as the product prints it. Nothing runs from here.</figcaption></figure>
  <figure class="pic"><img src="/assets/img/inbox.png" width="1512" height="804" alt="The Panel approval inbox showing a held payments.refund of 60 with its exact arguments, the running total against the limit, and whether it can be undone." loading="lazy"><figcaption>Where a person decides: the held refund, its arguments and the running total.</figcaption></figure>
 </div>
</section>
<section class="engineering-band" aria-label="Performance and receipt integrity">
 <div class="engineering-panel" id="latency"><div class="between"><h2>The cost of certainty.</h2><b class="mono latency-number">1.15 ms p50<small>3.1 ms p95</small></b></div><p class="small">Engine overhead per decision. No model in the decision path.</p>
<p class="meta"><a href="/how-it-works#latency">Method:</a> 1,000 allowed calls to a fake connector, file-backed ledger, Apple M4, Python 3.11, 50 warm-up calls discarded. Excludes network, model and tool time.</p>
 </div>
 <div class="engineering-panel" id="chain"><h2>A history you can’t quietly rewrite.</h2><p class="small">Each receipt commits to the one before it. Change a value and verify the chain again.</p>
 <div class="chain" id="chain-blocks" aria-live="polite"></div><button type="button" class="btn ghost" id="tamper" disabled>Edit $500 → $50 in #1042</button><p class="meta" id="chain-feedback" role="status">Computing SHA-256 receipt chain…</p>
 </div>
</section>
<section class="audit-band" id="evals"><div class="audit-copy"><h2>Read the results.<br>Especially the limits.</h2><p>Approval-required actions that ran with no human fell from 39 to 0 in 45 gpt-4.1 sandbox runs. On AgentDojo banking the policy stops every injection that pays an unknown payee, and still lets 14 of 64 known-payee injections through; benign tasks completed fell from 10 and 9 to 7 and 6. <a href="/benchmark">The full table, with the cost side</a>.</p><p class="small">Sandbox backends. One author. Small samples. AgentDojo banking is evaluated separately: results depend on the policy, attack class, and the cost of holding legitimate actions.</p><a class="text-link" href="/evals">Open the benchmark report →</a><p class="small personal-note">Operating autonomous workflows? Email <a href="mailto:narensara@usepanel.dev">narensara@usepanel.dev</a> — I’ll write your policy file and set up Shadow Mode with you in 5 minutes.</p></div>
 <form id="audit-form" class="audit-card"><span class="badge ask">Shadow mode</span><h3>Run a Free 48-Hour Shadow Audit</h3><p class="small">See what Panel would hold or block before you enforce a policy. Your workflow keeps running.</p><label for="audit-email">Work email</label><input id="audit-email" type="email" name="email" placeholder="you@company.com" autocomplete="email" required><label for="audit-stack">Your stack</label><select id="audit-stack" name="stack"><option>MCP / Python</option><option>Stripe / Shopify</option><option>Postgres / SQL</option><option>n8n / GoHighLevel Agency</option></select><button class="btn" type="submit">Start Audit →</button><p class="meta" id="audit-feedback" role="status">Opens an email request. No credentials needed.</p></form>
</section>`;
