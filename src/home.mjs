// Homepage: written for the person who owns the risk (support lead, agency owner, ops manager, founder).
// Engineer detail lives on /how-it-works, /security, /docs and /verify; this page links there instead of repeating it.
// Numbers: the eight $40 refunds, $100 per-refund limit, $200 hourly cap, 5 through / 3 stopped are `usepanel demo --split`
// (panel_firewall/firewall/demo_split.py), reproduced from the public GitHub repo at 64111b9 on 2026-12-15. Demo-workspace amounts are illustrative.
// Install source is GitHub: PyPI still has 0.3.1, which has no demo --split, verify-kit or bench.
const NAREN = 'mailto:narensara@usepanel.dev?subject=' + encodeURIComponent('Set up Panel shadow mode with me');

export const home = `
<section class="hero-band h-hero" id="top">
  <div class="h-hero-grid">
  <div class="h-hero-copy">
    <p class="h-kicker">For teams whose AI agent can refund, email or change customer records</p>
    <h1 class="h-h1">Eight $40 refunds. Each one allowed. Together, $120 over budget.</h1>
    <p class="h-lede">Your support agent sends eight customers a $40 refund at the same moment. Each refund is under your $100 limit, so each one, checked on its own, goes through: $320 out of an hourly refund budget of $200. Panel keeps the running total. It lets the first five through and stops the last three before any money moves.</p>
    <p class="h-what">Panel sits between your AI agent and the things it can do (refunds, customer emails, your CRM) and checks every action against rules you set, before it happens. Anything over a limit waits for a person.</p>
    <p class="h-also"><b>It would also have</b> held a $500 refund until someone approved it, refused to delete customer records, and warned that a customer email can’t be unsent.</p>
    <div class="h-actions"><a class="btn" href="#demo">Try it: stop a refund yourself</a><a class="btn ghost" href="/crash-test">See what your agent could do</a></div>
    <p class="h-eng"><a href="/how-it-works">For engineers: architecture, security and docs &rarr;</a></p>
  </div>
    <figure class="h-chart h-chart-hero">
      <figcaption><b>Eight $40 refunds, one hourly budget of $200</b><span>Bars show the running total.</span></figcaption>
      <div class="h-bars" role="img" aria-label="Eight $40 refunds against a $200 hourly budget. Refunds 1 to 5 bring the total to exactly $200 and go through. Refunds 6, 7 and 8 would take it to $240, $280 and $320, and are stopped.">
        <div class="h-cap"><span>$200 budget</span></div>
        ${[40, 80, 120, 160, 200, 240, 280, 320].map((v, i) => `<div class="h-bar ${i < 5 ? 'ok' : 'no'}" style="height:${(v / 320) * 100}%"><span>$${v}</span></div>`).join('')}
      </div>
      <div class="h-bar-labels" aria-hidden="true">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<span>${n}</span>`).join('')}</div>
      <p class="h-legend"><span><i class="ok"></i>Went through: refunds 1 to 5</span><span><i class="no"></i>Stopped before any money moved: refunds 6, 7, 8</span></p>
    </figure>
  </div>
  <div class="hero-stage">
  <div class="hero-product" id="demo" data-ui>
    <div class="console-top"><span>Try it: set a rule, then watch the agent ask</span><span class="mono">nothing to install</span></div>
    <div class="hp-body">
    <div class="rule-builder">
      <label for="rule-input">Tell Panel a rule in plain English</label>
      <form id="rule-form" class="input-row"><input id="rule-input" value="Hold any refund over $50" required maxlength="180"><button class="btn" type="submit">Apply rule</button></form>
      <div class="chips" aria-label="Example rules">
        <button type="button" data-preset="0" aria-pressed="true">Hold any refund over $50</button><button type="button" data-preset="1" aria-pressed="false">Refunds: $200 an hour, total</button><button type="button" data-preset="2" aria-pressed="false">Hold service quotes over $300</button><button type="button" data-preset="3" aria-pressed="false">Never delete customer records</button>
      </div>
      <p id="rule-feedback" class="small" role="status">Rule active. Refunds above $50 require human approval.</p>
      <details class="h-yaml"><summary>See the rule as an engineer writes it</summary><pre class="code policy-preview" id="policy-preview">actions:
  refunds.create:
    consent_over_amount: 50
# tools not listed here are blocked</pre></details>
    </div>
    <div class="approval-card">
      <div class="between"><span class="badge ask" id="decision-status">Held</span><span class="mono meta" id="decision-time">waiting for a person</span></div>
      <h2 id="action-title">Refund $500.00</h2><p class="small" id="action-meta">Support agent · order #1042</p>
      <div class="state-line"><span id="balance-label">Proposed balance</span><span class="mono" id="balance-preview">$1,200.00 → $700.00</span></div>
      <p class="decision-reason" id="decision-reason">Over the $50 limit. Nothing runs until you approve.</p>
      <div class="approval-actions"><button class="btn" id="approve" type="button">Approve</button><button class="btn ghost" id="deny" type="button">Deny</button><button class="text-button" id="reset-decision" type="button">Reset</button></div>
      <p id="decision-message" class="small" role="status"></p>
      <details class="receipt" id="receipt" hidden><summary id="receipt-label">View the signed record</summary><pre class="code" id="receipt-json"></pre></details>
    </div>
    </div>
    <div class="console-foot"><span>Your agent asks. Panel checks. Only then does the action run.</span><span>If Panel can't decide, nothing runs.</span></div>
  </div>
  </div>
</section>

<section class="h-sec h-stopped" id="stopped" aria-labelledby="stopped-h">
  <div class="h-head"><h2 id="stopped-h">What it would have stopped</h2><p>Four things an agent can do on a bad afternoon, and what Panel does about each. Every one comes from a rule you write.</p></div>
  <ul class="h-stops">
      <li><span class="badge block">Stopped</span><h3>Refunds 6, 7 and 8</h3><p>$40 each, each under the $100 limit. The first five had used the hour's $200, so these three never ran.</p></li>
      <li><span class="badge ask">Waits for you</span><h3>A $500 refund</h3><p>Over the $50 limit you set. The agent is told it's waiting; the money moves only if a person approves.</p></li>
      <li><span class="badge block">Stopped</span><h3>Deleting customer records</h3><p>Your rule says never. The agent is told no, and the record of that refusal is kept.</p></li>
      <li><span class="badge ask">Flagged</span><h3>A customer email that can't be unsent</h3><p>A refund can be reversed later. An email can't. Panel tells you which steps of a job can be undone before you approve it.</p></li>
  </ul>
</section>

<section class="h-sec h-you" id="is-this-you" aria-labelledby="you-h">
  <div class="h-head"><h2 id="you-h">Is this you?</h2><p>People find Panel by their situation, not their software.</p></div>
  <div class="h-you-grid">
    <article><h3>You run support bots for client accounts</h3><p class="h-risk">One bot per client, each allowed to refund, discount or email. A bad night on one account is your call to make the next morning.</p><p>Give each client its own limits. Anything over them waits for a person, and every decision is on a record you can show the client.</p></article>
    <article><h3>Your agent issues refunds through Stripe</h3><p class="h-risk">Each refund looks fine. The problem is twenty of them in ten minutes, or one for ten times the order.</p><p>Set a per-refund limit and a running total per hour. Refunds over either wait for someone to approve them.</p></article>
    <article><h3>Your agent writes to the CRM</h3><p class="h-risk">It updates contacts, deals and notes. One wrong instruction and it deletes or overwrites the wrong customers.</p><p>Block deletes outright, and hold changes you want a person to see first. Tools you never listed can't be used at all.</p></article>
  </div>
</section>

<section class="h-sec h-ladder" id="start" aria-labelledby="ladder-h">
  <div class="h-head"><h2 id="ladder-h">Start small. Each step takes you to the next.</h2><p>You don't need to install anything for the first two.</p></div>
  <ol class="h-rungs">
    <li><span class="h-n">1</span><div><h3>Play with the demo</h3><p>Set a rule and watch a $500 refund wait for approval. It runs in your browser.</p></div><a class="btn ghost" href="#demo">Open the demo</a></li>
    <li><span class="h-n">2</span><div><h3>Crash-test your agent's tools</h3><p>Paste the list of tools your agent can use, or pick a support bot, billing agent or CRM agent. You get back what it could do that you probably don't want, and the rule that stops each one. Nothing you paste leaves your browser.</p></div><a class="btn ghost" href="/crash-test">Run the crash test</a></li>
    <li><span class="h-n">3</span><div><h3>Run the audit on your own machine</h3><p>One command reads your agent's real tool list and drafts a rule file. Then shadow mode watches real traffic for 48 hours and reports what it would have stopped, while stopping nothing. Nothing leaves your machine.</p><p class="h-cmd"><code>pipx run --spec git+https://github.com/tenthlook/panel-firewall usepanel init -- &lt;the command that starts your tools&gt;</code></p></div><a class="btn ghost" href="/docs">The steps for your engineer</a></li>
    <li class="h-offer"><span class="h-n">4</span><div><h3>Let Naren set it up with you</h3><p>Email Naren, who builds Panel. He'll write your rule file with you and set up shadow mode in five minutes. After 48 hours you see exactly what Panel would have stopped. Free, and no passwords or API keys are needed to start.</p></div><a class="btn" href="#audit">Book the 5-minute setup</a></li>
    <li><span class="h-n">5</span><div><h3>Turn enforcement on</h3><p>Now Panel actually stops things. Free and self-hosted for one team. The Team plan ($149 a month, flat, early access) adds a hosted approval inbox and a year of records.</p></div><a class="btn ghost" href="/pricing">See pricing</a></li>
  </ol>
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
  <div class="film-side film-right"><p class="film-why" id="film-right">Panel holds it: 60 is over the $50 limit. The reviewer sees the rule that fired, the agent, exactly what it asked for, and the running total: 120 + 60 = 180 of 200.</p></div>
 </div>
 <div class="film-steps" hidden>
  <span data-at="0" data-left="An agent asks to refund $60." data-right="Panel holds it: 60 is over the $50 limit. The reviewer sees the rule that fired, the agent, exactly what it asked for, and the running total: 120 + 60 = 180 of 200."></span>
  <span data-at="9.1" data-left="A person decides." data-right="Unlock once with the approval PIN, then Approve or Deny. Nothing is pre-selected, and both choices take the same steps."></span>
  <span data-at="17.9" data-left="Approved, and on the record." data-right="The queue is empty and the decision is counted, including how long the reviewer looked before deciding."></span>
 </div>
 <p class="meta film-note" id="film-note">Recorded from Panel's own dashboard on a laptop: the real product. Only the payment system behind it is pretend.</p>
</section>

<section class="h-sec h-proof" id="proof" aria-labelledby="proof-h">
  <div class="h-head"><h2 id="proof-h">Why you can trust the record</h2></div>
  <div class="h-proof-grid">
    <div><h3>Nobody can quietly edit the history</h3><p>Change one number in Panel's record and the whole history fails the check, and anyone can run that check without us. <a href="/security#receipts">How the record is sealed &rarr;</a></p></div>
    <div><h3>Your rules decide, not an AI</h3><p>Whether an action is allowed or blocked comes from rules you wrote. Panel never uses an AI's judgment to let something through. <a href="/how-it-works#decision-path">What is in the decision &rarr;</a></p></div>
    <div><h3>Tested, with the limits stated</h3><p>Panel has been tested against real AI agents and a public attack benchmark. The results, and what they don’t show, are published in full. <a href="/evals">Full results and limits &rarr;</a></p></div>
  </div>
</section>

<section class="audit-band" id="audit"><div class="audit-copy"><h2>Free 48-hour<br>shadow audit.</h2><p>Tell us what your agent is allowed to do. Naren writes your rule file with you and sets up shadow mode in five minutes. For 48 hours Panel watches and stops nothing; then you see every action it would have held or blocked.</p><p class="small">No passwords, no API keys, no card. Panel runs on your own machine, so your customers' data stays with you.</p><p class="small personal-note">Rather just write? <a href="${NAREN}">narensara@usepanel.dev</a></p></div>
 <form id="audit-form" class="audit-card"><span class="badge ask">Shadow mode</span><h3>What is your agent allowed to do?</h3>
  <fieldset class="h-can"><legend class="small">Tick everything it can do today.</legend>
   <label><input type="checkbox" name="can" value="Issue refunds or credits"> Issue refunds or credits</label>
   <label><input type="checkbox" name="can" value="Send emails or messages to customers"> Send emails or messages to customers</label>
   <label><input type="checkbox" name="can" value="Change or delete customer records (CRM)"> Change or delete customer records</label>
   <label><input type="checkbox" name="can" value="Give discounts or change orders"> Give discounts or change orders</label>
   <label><input type="checkbox" name="can" value="Run database queries"> Run database queries</label>
   <label><input type="checkbox" name="can" value="Move money (payouts, transfers, invoices)"> Move money: payouts, transfers, invoices</label>
  </fieldset>
  <label for="audit-email">Work email</label><input id="audit-email" type="email" name="email" placeholder="you@company.com" autocomplete="email" required>
  <label for="audit-stack">What it runs on <span class="h-opt">(optional)</span></label><input id="audit-stack" name="stack" placeholder="e.g. Stripe, HubSpot, n8n, Zendesk, MCP">
  <button class="btn" type="submit">Request the audit &rarr;</button><p class="meta" id="audit-feedback" role="status">Opens an email in your own email app. Nothing is sent until you press send.</p></form>
</section>

<section class="h-sec h-devs" id="engineers" aria-labelledby="dev-h">
  <div><h2 id="dev-h">For engineers</h2><p>Open source (MIT), self-hosted, fails closed. The full architecture, threat model and docs are one click away.</p></div>
  <div class="h-devs-r">
    <div class="install-command"><code><span class="prompt" aria-hidden="true">$</span> pipx install git+https://github.com/tenthlook/panel-firewall</code><button type="button" data-copy="pipx install git+https://github.com/tenthlook/panel-firewall">Copy</button></div>
    <p class="h-devlinks"><a href="/how-it-works">Architecture</a><a href="/docs">Docs</a><a href="/security">Security</a><a href="/verify">Verify a record</a><a href="https://github.com/tenthlook/panel-firewall">GitHub</a></p>
  </div>
</section>`;
