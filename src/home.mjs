export const home = `
<section class="hero-band" id="how-it-works">
  <div class="hero-copy">
    <p class="eyebrow">CONTROL THE ACTION. KEEP THE RECEIPT.</p>
    <h1>Deterministic guardrails and rollback assurance for autonomous operations.</h1>
    <p class="lede">Panel enforces hard financial and security policies before tool calls run, captures signed before/after state diffs, verifies multi-step transactions, and rolls back mistakes in one click.</p>
    <div class="install-command" data-developer><code>$ pipx install panel-firewall</code><button type="button" data-copy="pipx install panel-firewall">Copy</button></div>
    <div class="install-command" data-manager hidden><code>Connect your workflow via webhook</code><a href="#install">Set up</a></div>
    <div class="hero-actions"><a class="btn" href="#demo">Try live demo ↓</a><a class="text-link" href="/how-it-works">Read the architecture</a></div>
    <p class="telemetry"><span class="status-dot"></span> Default-Deny MCP Proxy <span>·</span> 890+ tests passing <span>·</span> <span class="mono">0.36 ms p50</span></p>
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
      <div data-manager hidden><label for="approval-pin">Approval PIN <span class="meta">· use 1042 in this local workspace</span></label><input id="approval-pin" type="password" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="4-digit PIN"></div>
      <div class="approval-actions"><button class="btn" id="approve" type="button">Approve</button><button class="btn ghost" id="deny" type="button">Deny</button><button class="text-button" id="reset-decision" type="button">Reset</button></div>
      <p id="decision-message" class="small" role="status"></p>
      <details class="receipt" id="receipt" hidden><summary id="receipt-label">View signed receipt</summary><pre class="code" id="receipt-json"></pre></details>
    </div>
    <div class="console-foot"><span class="mono">agent → panel → tool</span><span>Fail closed. Every time.</span></div>
  </div>
</section>
<div class="proof-strip" aria-label="Benchmark summary">
 <div><b>39 → 0</b><span>APPROVAL BYPASSES</span><p>gpt-4.1 sandbox eval · 45 runs</p></div>
 <div><b>0.36 ms</b><span>MEDIAN OVERHEAD</span><p>AST check + state diff + Ed25519</p></div>
 <div><b>$300/day</b><span>SPLIT-CAP ENFORCED</span><p>Blocked the 8th $40 refund</p></div>
 <div><b>890+</b><span>PASSING TESTS</span><p>Deterministic fail-closed engine</p></div>
</div>
<section class="band" id="assurance">
 <div class="section-head"><div><p class="eyebrow">THE ASSURANCE STACK</p><h2>From permission to proof.</h2></div><p>One policy boundary. Four layers of assurance.<br>Inspect the mechanics behind every action.</p></div>
 <div class="inspector"><div class="inspector-tabs" role="tablist" aria-label="Assurance layers" aria-orientation="vertical">
  <button id="layer-0" role="tab" aria-selected="true" aria-controls="inspector-panel" tabindex="0" data-layer="0"><span class="mono">01 /</span><span>Counterfactual state diffs<small>& Ed25519 receipts</small></span></button>
  <button id="layer-1" role="tab" aria-selected="false" aria-controls="inspector-panel" tabindex="-1" data-layer="1"><span class="mono">02 /</span><span>Multi-step transaction<small>assurance</small></span></button>
  <button id="layer-2" role="tab" aria-selected="false" aria-controls="inspector-panel" tabindex="-1" data-layer="2"><span class="mono">03 /</span><span>Compensating rollback<small>in one command</small></span></button>
  <button id="layer-3" role="tab" aria-selected="false" aria-controls="inspector-panel" tabindex="-1" data-layer="3"><span class="mono">04 /</span><span>Policy discovery<small>& pre-prod simulation</small></span></button>
 </div><div id="inspector-panel" role="tabpanel" aria-labelledby="layer-0" tabindex="0"></div></div>
</section>
<section class="engineering-band" aria-label="Performance and receipt integrity">
 <div class="engineering-panel" id="latency"><p class="eyebrow">PERFORMANCE, ACCOUNTED FOR</p><div class="between"><h2>The cost of certainty.</h2><b class="mono latency-number">0.36 ms</b></div><p class="small">Median engine overhead per check. No model in the decision path.</p>
 <div class="flamebar" aria-label="Parse 0.04 ms, sqlglot 0.11 ms, policy 0.03 ms, state snapshot and Ed25519 WAL 0.18 ms"><span style="flex:4"></span><span style="flex:11"></span><span style="flex:3"></span><span style="flex:18"></span></div>
 <div class="latency-legend"><span><i></i>Parse <b>0.04 ms</b></span><span><i></i>sqlglot AST <b>0.11 ms</b></span><span><i></i>Policy <b>0.03 ms</b></span><span><i></i>State + Ed25519 WAL <b>0.18 ms</b></span></div>
 <div class="judge"><div class="between"><span>LLM-as-a-Judge guardrail</span><span class="mono">420 ms</span></div><div class="muted-bar"></div></div><p class="meta">Illustrative stage allocation and judge comparison; bars use separate scales. <a href="/evals#latency">Measured aggregate methodology</a>.</p>
 </div>
 <div class="engineering-panel" id="chain"><p class="eyebrow">TRUST, WITH A CHECKSUM</p><h2>A history you can’t quietly rewrite.</h2><p class="small">Each receipt commits to the one before it. Change a value and verify the chain again.</p>
 <div class="chain" id="chain-blocks" aria-live="polite"></div><button type="button" class="btn ghost" id="tamper" disabled>Edit $500 → $50 in #1042</button><p class="meta" id="chain-feedback" role="status">Computing SHA-256 receipt chain…</p>
 </div>
</section>
<section class="band" id="install"><div class="section-head"><div><p class="eyebrow">A SMALL CHANGE TO YOUR STACK</p><h2>At the boundary. Out of the way.</h2></div><p>Keep your agent and your tools.<br>Put Panel between them.</p></div>
 <div class="setup-card"><div class="setup-tabs" role="tablist" aria-label="Integration setup">
 <button id="setup-0" role="tab" aria-selected="true" aria-controls="setup-panel" data-setup="0">Claude Desktop / Cursor</button><button id="setup-1" role="tab" aria-selected="false" aria-controls="setup-panel" tabindex="-1" data-setup="1">Stripe & Postgres</button><button id="setup-2" role="tab" aria-selected="false" aria-controls="setup-panel" tabindex="-1" data-setup="2">n8n / Make / GoHighLevel</button></div><div id="setup-panel" role="tabpanel" aria-labelledby="setup-0" tabindex="0"></div></div>
</section>
<section class="audit-band" id="evals"><div class="audit-copy"><p class="eyebrow">EVIDENCE OVER ADJECTIVES</p><h2>Read the results.<br>Especially the limits.</h2><p>940 task-runs across gpt-4.1 and gpt-4.1-mini. Approval bypasses fell from 39 to 0 in 45 approval-required runs.</p><p class="small">Sandbox backends. One author. Small samples. AgentDojo banking is evaluated separately: results depend on the policy, attack class, and the cost of holding legitimate actions.</p><a class="text-link" href="/evals">Open the benchmark report →</a><p class="small personal-note">Operating autonomous workflows? Email <a href="mailto:narensara@usepanel.dev">narensara@usepanel.dev</a> — I’ll write your policy file and set up Shadow Mode with you in 5 minutes.</p></div>
 <form id="audit-form" class="audit-card"><span class="badge ask">Shadow mode</span><h3>Run a Free 48-Hour Shadow Audit</h3><p class="small">See what Panel would hold or block before you enforce a policy. Your workflow keeps running.</p><label for="audit-email">Work email</label><input id="audit-email" type="email" name="email" placeholder="you@company.com" autocomplete="email" required><label for="audit-stack">Your stack</label><select id="audit-stack" name="stack"><option>MCP / Python</option><option>Stripe / Shopify</option><option>Postgres / SQL</option><option>n8n / GoHighLevel Agency</option></select><button class="btn" type="submit">Start Audit →</button><p class="meta" id="audit-feedback" role="status">Opens an email request. No credentials needed.</p></form>
</section>`;
