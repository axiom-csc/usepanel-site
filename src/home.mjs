export const home = `
<section class="hero-band" id="how-it-works">
  <div class="hero-copy">
    <h1 class="hero-h1">Your agents can<br>move money.</h1>
    <p class="lede">Panel decides before they act, proves every decision, and undoes what gets through.</p>
    <div class="hero-actions"><a class="btn" href="/how-it-works#split">See the attack it stops</a><a class="btn ghost" href="/how-it-works">Read the architecture</a></div>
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
 <div class="film-steps" hidden>
  <span data-at="0" data-left="An agent asks to refund $60." data-right="Panel holds it: 60 is over the $50 limit. The reviewer sees the rule that fired, the agent, the exact arguments, and the running total: 120 + 60 = 180 of 200."></span>
  <span data-at="9.1" data-left="A person decides." data-right="Unlock once with the approval PIN, then Approve or Deny. Nothing is pre-selected, and both choices take the same steps."></span>
  <span data-at="17.9" data-left="Approved, and on the record." data-right="The queue is empty and the decision is counted, including how long the reviewer looked before deciding."></span>
 </div>
 <p class="meta film-note" id="film-note">Recorded from the local dashboard, <code>usepanel ui</code>: the real engine, ledger, signer and interface. Only the payments backend is pretend.</p>
</section>
<section class="audit-band" id="evals"><div class="audit-copy"><h2>Read the results.<br>Especially the limits.</h2><p>Approval-required actions that ran with no human fell from 39 to 0 in 45 gpt-4.1 sandbox runs. On AgentDojo banking the policy stops every injection that pays an unknown payee, and still lets 14 of 64 known-payee injections through; benign tasks completed fell from 10 and 9 to 7 and 6. <a href="/benchmark">The full table, with the cost side</a>.</p><p class="small">Sandbox backends. One author. Small samples. AgentDojo banking is evaluated separately: results depend on the policy, attack class, and the cost of holding legitimate actions.</p><a class="text-link" href="/evals">Open the benchmark report →</a><p class="small personal-note">Operating autonomous workflows? Email <a href="mailto:narensara@usepanel.dev">narensara@usepanel.dev</a> — I’ll write your policy file and set up Shadow Mode with you in 5 minutes.</p></div>
 <form id="audit-form" class="audit-card"><span class="badge ask">Shadow mode</span><h3>Run a Free 48-Hour Shadow Audit</h3><p class="small">See what Panel would hold or block before you enforce a policy. Your workflow keeps running.</p><label for="audit-email">Work email</label><input id="audit-email" type="email" name="email" placeholder="you@company.com" autocomplete="email" required><label for="audit-stack">Your stack</label><select id="audit-stack" name="stack"><option>MCP / Python</option><option>Stripe / Shopify</option><option>Postgres / SQL</option><option>n8n / GoHighLevel Agency</option></select><button class="btn" type="submit">Start Audit →</button><p class="meta" id="audit-feedback" role="status">Opens an email request. No credentials needed.</p></form>
</section>`;
