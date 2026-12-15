const R = 'https://github.com/tenthlook/panel-firewall';
const mail = (s) => `mailto:narensara@usepanel.dev?subject=${encodeURIComponent(s)}`;
const pre = (t) => `<pre tabindex="0">${t}</pre>`;
const DEMO = `Panel: the split-transaction demo   8 refunds of &#36;40, fired at the same instant, against a &#36;200/hour cap
Pretend payments backend; real policy engine, ledger and signer. Temporary key and ledger, deleted afterwards. No network, no account.

Part 1: Per-call authorization only
  rule: each refund is checked on its own against a &#36;100 per-refund limit; there is no cumulative rule
  every refund alone is legal: &#36;40 &lt; &#36;100
  result: 8 executed, 0 refused   money out: &#36;320   (cap &#36;200)

Part 2: With the cumulative invariant
  rule: each refund is checked on its own against a &#36;100 per-refund limit, AND against &#36;200 total in the last hour (reserved at check time)
  every refund alone is legal: &#36;40 &lt; &#36;100
  result: 5 executed, 3 refused   money out: &#36;200   (cap &#36;200)
  refusal: cumulative 240 in 3600s would exceed 200

Part 3: recovery for what got through in part 1
  &#36;320 left the building and 8 customers were emailed. &#96;usepanel rollback&#96; builds the plan from the signed before/after records:
    UNDO   8 x payments.refund -&gt; payments.reverse_refund(refund_id, &#36;40)   (each one named by the receipt that created it)
    NO INVERSE  8 x email.send_receipt   irreversible or unclassified; manual remediation required
    An email that was sent cannot be unsent. Panel lists it as manual remediation instead of pretending, and does not run anything until you confirm the plan.

Evidence
  part 1: 17 signed receipts, 17 verify, chain intact: True
  part 2: 14 signed receipts, 14 verify, chain intact: True
Next: &#96;usepanel verify-chain&#96;, &#96;usepanel rollback&#96;, and spec/verify/ in the repo check receipts without trusting Panel.`;
const VERIFY_OUT = `== sample
VALID: 9 receipts, chain intact from genesis, head 879793a3e89a689f0aa73aaceb066584932fe69de844a40f7c8af312d8aa9b83
(exit 0)
== sample-tampered
BROKEN at receipt index 3 (of 9): signature does not match the receipt (altered, or wrong key)
  - receipt #4: signature does not match the receipt (altered, or wrong key)
  - receipt #5: previous-receipt hash does not match the receipt before it: a receipt was edited, deleted, inserted or reordered
(exit 1)
== sample-truncated
BROKEN at receipt index 6 (of 6): truncated: the checkpoint recorded 9 receipts, the log has 6
  - truncated: the checkpoint recorded 9 receipts, the log has 6
(exit 1)
== what did the policy say at 14:02 on Tuesday 2026-12-08?
# policy sha256 b7caa85a469dbafd64b3b177d18d26217ff9123abb287a125e4c56ea3b2207b4
# version refunds-v2  in force from 2026-12-08 13:30:00Z  recorded 2026-12-08 13:30:00Z
version: refunds-v2
mode: auto
default_allow: false
actions:
  support.lookup_order: {risk: read}
  support.refund: {risk: write, max_amount: 500, consent_over_amount: 50}`;

export const home = `
<section class="hero shell">
  <div class="hero-copy">
    <h1>Your AI agents can move money and change production data. Panel decides before they act, proves every decision, and undoes what gets through.</h1>
    <p class="hero-lede">Runtime authorization for AI agents: prevent, prove, recover. Deterministic policy with no LLM in the enforcement path. Signed receipts your auditor can verify without us. Self-hosted and open source.</p>
    <div class="hero-actions"><a class="btn" href="#split">See the attack it stops</a><a class="link" href="#verify">Verify it yourself</a></div>
    <div class="install"><code>pipx run panel-firewall demo --split</code><button type="button" class="link-btn" data-copy="pipx run panel-firewall demo --split">Copy</button></div>
    <p class="fine">MIT licensed, Python 3.11+. No account. Everything runs on your machine.</p>
  </div>
</section>

<section class="section shell" id="split">
  <div class="section-intro wide"><h2>Eight refunds, each one legal, together a breach</h2>
  <p>Eight $40 refunds are fired at the same instant against a $200 hourly cap. Every call, looked at alone, passes: the per-refund limit is $100. Per-call authorization cannot see the problem, because the problem is not in any one call. A cumulative invariant can, and Panel reserves the amount in the same write as the check, so doing it in parallel does not help.</p></div>
  <figure class="snippet"><figcaption><span>usepanel demo --split (real output, unedited)</span><button type="button" class="link-btn" data-copy="pipx run panel-firewall demo --split">Copy command</button></figcaption>${pre(DEMO)}</figure>
  <div class="facts">
    <div><h3>Prevent</h3><p>Part 2: exactly five go through and three are refused at the moment of the check, not after the money has moved.</p></div>
    <div><h3>Recover</h3><p>Part 3: for what got through anyway, a rollback plan built from the signed before/after record. Eight refunds can be compensated. Eight emails cannot be unsent, and Panel says so instead of pretending.</p></div>
    <div><h3>Reproduce</h3><p>One command, a temporary key and ledger, no network, no account. Part 1 is the same engine with the cumulative rule switched off to show what per-call checking alone allows; it is not a measurement of any other product. <a class="link" href="/how-it-works">How it works</a></p></div>
  </div>
</section>

<section class="section shell" id="verify">
  <div class="section-intro wide"><h2>Verify it yourself</h2><p>You do not need Panel, an account or a network to check a receipt log. Download the kit, run one command with Python 3.9 or later, and no <code>pip install</code>.</p></div>
  <div class="integration">
    <div>
      <p><a class="btn" href="/assets/verify/panel-verify-kit.zip">Download the verification kit (31 KB)</a></p>
      <p class="fine">Contains: a sample receipt chain, a deliberately tampered copy, a truncated copy, the standalone verifier (standard library only), the policy lookup, and the format spec. <a class="link" href="/verify">What is in it and what it does not prove</a></p>
      <figure class="snippet"><figcaption><span>one line, for an auditor</span><button type="button" class="link-btn" data-copy="python3 panel_verify.py sample/log.json --pubkey &quot;$(cat sample/pubkey.txt)&quot; --checkpoint sample/checkpoint.json --details sample/details.json">Copy</button></figcaption>${pre('python3 panel_verify.py sample/log.json --pubkey "$(cat sample/pubkey.txt)" \\\n  --checkpoint sample/checkpoint.json --details sample/details.json')}</figure>
    </div>
    <div>${pre(VERIFY_OUT)}</div>
  </div>
  <div class="facts">
    <div><h3>It fails correctly</h3><p>Change one receipt and the verifier names the first one that no longer verifies. Delete the newest receipts and the signed checkpoint says how many are missing.</p></div>
    <div><h3>What did the policy say at 14:02 last Tuesday?</h3><p>Policies are stored bi-temporally: when they were in force and when the log learned of them. <code>python3 policy_at.py sample/policy_history.json --at 2026-12-08T14:02:00Z</code> prints the exact policy, re-hashed against the hash in the receipts.</p></div>
  </div>
</section>

<section class="section shell" id="trust">
  <div class="section-intro wide"><h2>Deployment and trust</h2><p>Panel is a library and a local service you run. There is nothing to send us.</p></div>
  <div class="facts">
    <div><h3>Runs entirely in your infrastructure</h3><p>Decisions, the ledger, the signing key and the receipts live on your hosts. Nothing leaves unless you connect the optional hosted inbox, and what that receives is hashes, verdicts and a scrubbed sentence, never arguments. The paid control plane is never in the decision path: enforcement points keep enforcing the last good signed policy when it is unreachable. <a class="link" href="/how-it-works">Architecture and data flow</a></p></div>
    <div><h3>Open-source core</h3><p>The whole enforcement engine, the receipt and record formats, the verifier and the rollback planner are <a class="link" href="${R}/blob/main/LICENSE">MIT licensed</a>. The paid control plane uses the same four published interfaces any third party would; there is no hidden <code>ee/</code> directory. <a class="link" href="${R}/tree/main/spec/interfaces">The interfaces</a></p></div>
    <div id="latency-note"><h3>Latency, with methodology</h3><p>1.1495 ms median, 3.1045 ms p95, 6.7242 ms p99 for one allowed call through <code>Firewall.handle</code>, including the file-backed ledger write, the transaction record and the Ed25519 signature. 1,000 distinct calls to a fake connector, 50 warm-up calls discarded, Apple M4 (10 cores, 16 GB), macOS 26.4, Python 3.11, on AC power. It excludes network, the model and the tool itself. <a class="link" href="/how-it-works#latency">Full method</a></p></div>
  </div>
  <p class="source"><a class="link" href="/security">Security</a><a class="link" href="/pricing">Pricing</a><a class="link" href="/limits">What Panel does not do</a><a class="link" href="/benchmark">Benchmark, with utility numbers</a></p>
</section>`;
