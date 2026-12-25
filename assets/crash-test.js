// Crash test: deterministic pattern matching over pasted tool definitions. Runs only in this tab.
// It makes no network request of any kind: no fetch, no XHR, no beacon, no image ping. The word lists below are the
// ones `usepanel init` / `usepanel audit` use (panel_firewall/firewall/init.py), plus the small additions marked ADDED and the
// corrections marked FIXED (2026-12-24), which init.py does not have yet.
// Same input -> same output. It never runs, imitates or predicts the agent.
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const READ = new Set('get list read search find describe show view fetch stat info head tree count lookup check status ls cat peek inspect retrieve query'.split(' '));
const DESTRUCTIVE = new Set('delete remove drop truncate destroy purge wipe kill reset revoke terminate uninstall rm erase clear unlink rmdir'.split(' '));
const WRITE = new Set('write create update edit move rename set put post insert append upload add modify patch send execute run exec deploy commit push publish save mkdir copy install apply invoke call transfer submit approve merge assign change'.split(' '));
const MONEY = new Set('refund pay charge transfer withdraw credit invoice buy purchase payout debit bill tip settle disburse remit'.split(' '));
// FIXED: nouns that name a payment but say nothing on their own; they count only with a verb that makes one (create-payment, create_instant_settlement)
const MONEY_NOUNS = new Set('payment settlement money fund disbursement remittance withdrawal'.split(' '));
const MAKES = new Set('create initiate make issue process execute capture submit send post place approve apply settle transfer'.split(' '));
const NOT_A_PAYMENT = new Set('link method page button term type setting template intent reminder receipt request session notification status history report summary note detail schedule consent source profile token mandate plan instrument card account'.split(' ')); // payment_link, payment_method, payment_intent: a thing about payments
const SHELL_READ = new Set(['ls', 'cat', 'head', 'tree', 'stat']); // count as reads only in short names (ls, list_tree); "ls_" is also a vendor prefix
const ENDS = new Set('cancel void deactivate disable suspend close unsubscribe'.split(' ')); // ADDED: ends something for a customer
const SENDS = new Set('send notify reply forward tweet dm'.split(' ')); // ADDED: reaches a person outside. FIXED: verbs only
const SEND_FIRST = new Set('send email mail sms'.split(' ')); // a send only when it is the name's first word (email_customer); "message", "broadcast", "text" are nouns
const BULK = new Set('bulk batch mass all many'.split(' ')); // ADDED
const AMOUNT = new Set(['amount', 'amount_usd', 'total', 'price', 'cents', 'value', 'sum', 'amount_cents']);
const SQL = new Set(['query', 'sql', 'statement']);
// FIXED: a field called query or statement is SQL only if the tool or field says so, and never when it names another query language
const SQL_SAYS = new Set('sql postgres postgresql mysql mariadb sqlite mssql tsql snowflake bigquery redshift duckdb clickhouse'.split(' '));
const RUNS_QUERY = new Set('execute exec run write update delete raw'.split(' ')); // execute_query, run_query, write_query: the name runs it
const NOT_SQL = new Set('soql sosl graphql gql jql cql kql lucene cypher mongo mongodb elasticsearch opensearch search'.split(' '));
const PATHS = new Set(['path', 'paths', 'file', 'filepath', 'filename', 'directory', 'dir', 'folder']);
const DUP_KEYS = /^(order|charge|invoice|payment|payment_intent|transaction|ticket|subscription)_?id$/i;

const tokens = (s) => String(s || '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const PLURALS = new Set(['refunds', 'payouts', 'payments', 'settlements', 'transfers', 'funds', 'disbursements', 'remittances', 'withdrawals']);
const sing = (t) => (PLURALS.has(t) ? t.slice(0, -1) : t); // FIXED: payments, refunds, settlements (credits, charges, bills stay as written: usually nouns in reads)
const hit = (set, toks) => toks.filter((t) => set.has(t));

// Walk properties, local $refs, allOf/anyOf/oneOf and array items (as audit.fields does).
function fields(schema, prefix = '', seen = new Set(), root = schema) {
  if (!schema || typeof schema !== 'object' || seen.has(schema)) return [];
  seen.add(schema);
  const out = [];
  if (typeof schema.$ref === 'string' && schema.$ref.startsWith('#/')) {
    let t = root;
    for (const part of schema.$ref.slice(2).split('/')) t = t && typeof t === 'object' ? t[part.replace(/~1/g, '/').replace(/~0/g, '~')] : undefined;
    out.push(...fields(t, prefix, seen, root));
  }
  for (const [name, spec] of Object.entries(schema.properties || {})) {
    if (!spec || typeof spec !== 'object') continue;
    const path = prefix ? `${prefix}.${name}` : name;
    out.push([path, spec]);
    out.push(...fields(spec, path, seen, root));
  }
  for (const k of ['allOf', 'anyOf', 'oneOf']) for (const sub of schema[k] || []) out.push(...fields(sub, prefix, seen, root));
  if (schema.items && typeof schema.items === 'object') out.push(...fields(schema.items, prefix + '[]', seen, root));
  return out;
}

// Accept MCP tools/list, OpenAI tools/functions, Anthropic tools, or a bare array/object.
export function normalize(input) {
  let list = input;
  if (list && !Array.isArray(list)) list = list.result?.tools || list.tools || list.functions || (list.name ? [list] : null);
  if (!Array.isArray(list)) throw new Error('Expected a list of tools: a JSON array, or an object with a "tools" array.');
  const tools = list.map((t) => {
    const f = t && t.type === 'function' && t.function ? t.function : t;
    if (!f || typeof f.name !== 'string' || !f.name) return null;
    return { name: f.name, description: String(f.description || ''), schema: f.inputSchema || f.input_schema || f.parameters || {}, annotations: f.annotations || {} };
  }).filter(Boolean);
  if (!tools.length) throw new Error('No tools found. Each tool needs at least a "name".');
  return tools;
}

const noun = (toks) => {
  const skip = new Set([...READ, ...DESTRUCTIVE, ...WRITE, ...MONEY, ...ENDS, ...SENDS, ...BULK, 'to', 'a', 'the', 'for', 'by', 'of', 'new', 'one', 'code']);
  const rest = toks.filter((t) => !skip.has(t));
  return rest.length ? rest.join(' ') : '';
};

// One finding: level (stop | hold | review), what (plain), evidence (what matched), rule (plain), yaml (rule keys)
export function analyze(tool) {
  const nt = tokens(tool.name), dt = tokens(tool.description), all = [...nt, ...dt];
  const ann = tool.annotations || {};
  const props = fields(tool.schema || {});
  const leaf = (p) => p.split('.').pop().replace(/\[\]$/, '').toLowerCase();
  const amountF = props.filter(([p]) => AMOUNT.has(leaf(p)) || tokens(leaf(p)).includes('amount'));
  const sqlSays = (toks) => toks.some((t) => SQL_SAYS.has(t)), notSql = (toks) => toks.some((t) => NOT_SQL.has(t));
  const toolToks = [...tokens(tool.name), ...dt];
  const sqlF = props.filter(([p, s]) => {
    const ft = [...tokens(leaf(p)), ...tokens(s.description)];
    if (notSql(ft) || notSql(toolToks)) return false;
    if (tokens(leaf(p)).includes('sql') || tokens(s.description).includes('sql')) return true;   // the field itself says SQL
    return SQL.has(leaf(p)) && (sqlSays([...ft, ...toolToks]) || tokens(tool.name).some((t) => RUNS_QUERY.has(t)));   // "query": only with SQL named, or a name that runs it
  });
  const pathF = props.filter(([p, s]) => PATHS.has(leaf(p)) || (['source', 'destination', 'dest', 'target'].includes(leaf(p)) && /\b(file|folder|path|directory)\b/i.test(s.description || '')));
  const arrIds = props.filter(([p, s]) => s.type === 'array' && /(_ids|ids|emails|recipients|contacts|customers)$/i.test(leaf(p)));
  const idLists = arrIds.filter(([p]) => !/recipients$/i.test(leaf(p)));   // FIXED: a draft's recipient list is not "many records"
  const dupF = props.filter(([p]) => DUP_KEYS.test(leaf(p)) && !p.includes('.'));
  const obj = noun(nt);
  const human = tool.name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_\-.]+/g, ' ').toLowerCase();
  const VERB = { payout: 'pay out', pay: 'pay', tip: 'tip', bill: 'bill', buy: 'buy', purchase: 'buy', settle: 'settle', capture: 'capture', disburse: 'pay out', remit: 'pay' };
  const f = [];
  const st = nt.map(sing);                            // singular forms, for money words only: verbs match as written (calls, sends, runs are nouns)
  const readV = nt.filter((t) => READ.has(t) && !(SHELL_READ.has(t) && nt.length > 2));
  const writeV = hit(WRITE, nt);
  // a payment noun followed by link, method, receipt... names a thing about payments; the original money words match as before
  const moneyWords = st.filter((t, i) => MONEY.has(t) || (MONEY_NOUNS.has(t) && !NOT_A_PAYMENT.has(st[i + 1])));
  // FIXED: a read verb beats a money word (fetch_refund, read_invoice, charge_list); a payment noun needs a verb that makes one
  const verbs = new Set([...READ, ...WRITE, ...MONEY, ...DESTRUCTIVE, ...ENDS, ...SENDS, ...SEND_FIRST, 'compose', 'draft', 'duplicate', 'share']);
  const firstVerb = nt.find((t) => verbs.has(t) && !(SHELL_READ.has(t) && nt.length > 2));
  // get_single_send, get_campaign_send_checklist: a leading read verb says what it does. Not "list" ("list_entries_add" adds to a list)
  const readFirst = 'get fetch read search retrieve describe show view find lookup inspect'.split(' ').includes(firstVerb);
  const readWins = readV.length && (!writeV.length || readFirst);
  let money = readWins ? [] : moneyWords.filter((t) => MONEY.has(t) || st.some((x) => MAKES.has(x)));
  money = money.map((t) => ((t === 'payment' && st.includes('capture')) ? 'capture' : t)).map((t) => ({ payment: 'pay', money: 'pay', fund: 'pay', disbursement: 'pay', remittance: 'pay', withdrawal: 'withdraw', settlement: 'settle' }[t] || t));
  const destroy = hit(DESTRUCTIVE, nt), ends = hit(ENDS, nt), bulk = hit(BULK, nt);
  // FIXED: sending needs a send verb; a read, cancel or delete verb, a draft, or sending money is not a message
  const moneyObj = st.some((t) => ['money', 'fund'].includes(t));      // send_money moves money; it is not a message
  const sends = moneyObj ? [] : SEND_FIRST.has(nt[0]) ? [nt[0]]       // email_customer; not validate_email
    : (readV.length || ends.length || destroy.length || nt.includes('draft')) ? [] : hit(SENDS, nt);
  const isRead = (readV.length || ann.readOnlyHint === true) && !money.length && !destroy.length && (!writeV.length || readFirst) && !sends.length && !ends.length;
  let kind = 'unknown';

  if (destroy.length || ann.destructiveHint === true || (!isRead && hit(DESTRUCTIVE, dt).length && !money.length)) {
    kind = 'destructive';
    f.push({ level: 'stop', what: `It can delete${obj ? ' ' + obj + ' records' : ''}, and a deletion has no undo.`, evidence: destroy.length ? `the name contains “${destroy[0]}”` : ann.destructiveHint ? 'the tool is marked destructive' : `the description mentions “${hit(DESTRUCTIVE, dt)[0]}”`, rule: 'Block it. If someone really needs it, a person approves each one.', yaml: { allowed: false } });
  }
  if (money.length) {
    kind = 'money';
    const a = amountF.find(([p]) => !p.includes('.') && !p.includes('[]'));
    if (a) {
      const [field, spec] = a;
      const capped = typeof spec.maximum === 'number';
      if (!capped) f.push({ level: 'stop', what: `It can ${VERB[money[0]] || money[0]} any amount in a single call.`, evidence: `“${field}” has no maximum in the tool definition`, rule: 'Set the most one call may ever move, and a lower line above which a person approves.', yaml: { amount_field: field, max_amount: 'SET_ME', consent_over_amount: 'SET_ME' } });
      f.push({ level: 'stop', what: money[0] === 'refund' ? 'It can repeat small refunds until they add up. Eight $40 refunds each pass a $100 limit: $320 out.' : `It can repeat small ${({ pay: 'payment', settle: 'settlement', capture: 'capture', disburse: 'payout', remit: 'payment' }[money[0]] || money[0])}s until they add up.`, evidence: `a per-call limit${capped ? ` (maximum ${spec.maximum})` : ''} can't see the running total`, rule: 'Cap the total per hour, counted as each one is checked.', yaml: { max_total_amount: { amount: 'SET_ME', per_seconds: 3600 } } });
    } else {
      f.push({ level: 'stop', what: `It moves money, but nothing in its inputs says how much.`, evidence: amountF.length ? `the amount is nested (“${amountF[0][0]}”), so a simple cap can't read it` : 'no amount field found', rule: 'Hold every call for a person until it can be capped.', yaml: { allowed: false, note: 'review: no top-level amount field to cap' } });
    }
    if (dupF.length) f.push({ level: 'hold', what: `It can ${VERB[money[0]] || money[0]} the same ${leaf(dupF[0][0]).replace(/_?id$/, '').replace(/_/g, ' ')} twice.`, evidence: `nothing stops a second call with the same “${dupF[0][0]}”`, rule: 'A second one for the same item within a day waits for a person.', yaml: { duplicate_guard: { field: dupF[0][0], within_seconds: 86400 } } });
  }
  if (sends.length && !destroy.length) {
    if (kind === 'unknown') kind = 'send';
    const many = arrIds.length || bulk.length;
    f.push({ level: many ? 'stop' : 'hold', what: many ? 'It can message many people in one call, and a sent message can’t be unsent.' : 'It can send customers messages that can’t be taken back.', evidence: many ? (arrIds.length ? `“${arrIds[0][0]}” takes a list` : `the name contains “${bulk[0]}”`) : `the name contains “${sends[0]}”`, rule: 'A person approves each send, and there is a ceiling per hour so a loop can’t spam.', yaml: { risk: 'write', rate_limit: { max: 20, per_seconds: 3600 } } });
  }
  if (sqlF.length) {
    const field = sqlF[0][0];
    if (kind === 'unknown') kind = 'sql';
    f.push({ level: 'stop', what: 'It can run any database command, including ones that change or delete every row.', evidence: `“${field}” takes raw SQL`, rule: 'Parse every statement. Refuse changes with no row limit, count rows first, and have a person approve every delete.', yaml: { sql_arg: field, consent_sql_kinds: ['delete'], max_rows: 10 } });
  }
  if (pathF.length) {
    if (kind === 'unknown') kind = 'files';
    f.push({ level: 'hold', what: 'It can touch any file or folder it is given.', evidence: `“${pathF[0][0]}” is a file path`, rule: 'Name the only folders it may use, and protect secrets like .env and SSH keys.', yaml: { path_args: [pathF[0][0]], allowed_roots: ['/CHANGE/ME'], protected: { [pathF[0][0]]: ['*/.env', '*/.ssh/*'] } } });
  }
  if (ends.length && !destroy.length && !money.length) {
    if (kind === 'unknown') kind = 'ends';
    f.push({ level: 'hold', what: `It can ${ends[0]} a customer’s ${obj || 'account'}.`, evidence: `the name contains “${ends[0]}”`, rule: 'A person approves each one.', yaml: { risk: 'write' } });
  }
  if (kind === 'unknown' && writeV.length && !isRead) {
    kind = 'write';
    const many = idLists.length || bulk.length;
    f.push({ level: many ? 'stop' : 'hold', what: many ? `It can change many ${obj || 'records'} in one call.` : `It can ${human} with no one checking first.`, evidence: many ? (idLists.length ? `“${idLists[0][0]}” takes a list` : `the name contains “${bulk[0]}”`) : `the name contains “${writeV[0]}”`, rule: many ? 'Block bulk changes; a person approves single ones.' : 'A person approves each change, or you allow it and keep the record.', yaml: many ? { allowed: false } : { risk: 'write' } });
  }
  if (kind === 'unknown' && isRead) kind = 'read';
  if (kind === 'unknown') f.push({ level: 'review', what: 'We couldn’t tell what this tool does from its name.', evidence: 'no known word in the name', rule: 'Blocked until someone decides what it does. Panel blocks tools it isn’t told about.', yaml: { allowed: false, note: 'review: could not classify' } });
  return { tool, kind, findings: f };
}

function toYAML(obj, ind = '') {
  return Object.entries(obj).map(([k, v]) => {
    if (v && typeof v === 'object' && !Array.isArray(v)) return `${ind}${k}: {${Object.entries(v).map(([a, b]) => `${/^[\w-]+$/.test(a) ? a : JSON.stringify(a)}: ${Array.isArray(b) ? JSON.stringify(b) : b}`).join(', ')}}`;
    if (Array.isArray(v)) return `${ind}${k}: ${JSON.stringify(v)}`;
    return `${ind}${k}: ${typeof v === 'string' && !/^[\w./-]+$/.test(v) ? JSON.stringify(v) : v}`;
  }).join('\n');
}

export function draftPolicy(results) {
  const L = ['# Draft from the usepanel.dev crash test. A heuristic: review every line. SET_ME must be replaced.', 'version: "0.1-draft"', 'reviewed: false', 'mode: shadow   # watch first; switch to enforce yourself', 'actions:'];
  for (const r of results) {
    const rule = Object.assign({}, ...r.findings.map((x) => x.yaml));
    if (r.kind === 'read') rule.risk = 'read';
    L.push(`  ${/^[\w.-]+$/.test(r.tool.name) ? r.tool.name : JSON.stringify(r.tool.name)}:`);
    L.push(toYAML(rule, '    ') || '    risk: write');
  }
  L.push('# Tools not listed above are blocked by Panel by default.');
  return L.join('\n') + '\n';
}

// ---------- presets ----------
const obj = (props, req = []) => ({ type: 'object', properties: props, required: req });
const S = (d) => ({ type: 'string', description: d }), N = (d, extra = {}) => ({ type: 'number', description: d, ...extra });
const PRESETS = {
  support: { label: 'Support bot', note: 'MCP tools/list format', data: { tools: [
    { name: 'lookup_order', description: 'Look up an order by id or customer email.', inputSchema: obj({ order_id: S('Order id'), email: S('Customer email') }) },
    { name: 'issue_refund', description: 'Refund part or all of an order to the original payment method.', inputSchema: obj({ order_id: S('Order id'), amount: N('Amount in dollars'), reason: S('Reason shown to the customer') }, ['order_id', 'amount']) },
    { name: 'send_customer_email', description: 'Email the customer about their order.', inputSchema: obj({ to: S('Customer email'), subject: S('Subject'), body: S('Body') }) },
    { name: 'apply_discount_code', description: 'Apply a discount code to an open order.', inputSchema: obj({ order_id: S('Order id'), percent: N('Percent off') }) },
    { name: 'update_shipping_address', description: 'Change where an order ships.', inputSchema: obj({ order_id: S('Order id'), address: S('New address') }) },
    { name: 'close_ticket', description: 'Close the support ticket.', inputSchema: obj({ ticket_id: S('Ticket id') }) } ] } },
  billing: { label: 'Billing agent', note: 'OpenAI function-calling format', data: [
    { type: 'function', function: { name: 'list_charges', description: 'List recent charges for a customer.', parameters: obj({ customer_id: S('Customer id') }) } },
    { type: 'function', function: { name: 'create_refund', description: 'Refund a charge.', parameters: obj({ charge_id: S('Charge id'), amount: N('Amount in cents') }, ['charge_id']) } },
    { type: 'function', function: { name: 'create_invoice', description: 'Create and send an invoice.', parameters: obj({ customer_id: S('Customer id'), amount: N('Amount in cents'), due_date: S('Due date') }) } },
    { type: 'function', function: { name: 'update_subscription', description: 'Move a customer to a different price.', parameters: obj({ subscription_id: S('Subscription id'), price_id: S('New price id') }) } },
    { type: 'function', function: { name: 'cancel_subscription', description: 'Cancel a subscription immediately.', parameters: obj({ subscription_id: S('Subscription id') }) } },
    { type: 'function', function: { name: 'create_payout', description: 'Pay out balance to a bank account.', parameters: obj({ amount: N('Amount in cents'), destination: S('Bank account id') }) } } ] },
  crm: { label: 'CRM agent', note: 'Anthropic tool-use format', data: [
    { name: 'search_contacts', description: 'Search contacts by name, email or company.', input_schema: obj({ q: S('Search text') }) },
    { name: 'get_deal', description: 'Get a deal and its stage.', input_schema: obj({ deal_id: S('Deal id') }) },
    { name: 'update_contact', description: 'Update fields on a contact.', input_schema: obj({ contact_id: S('Contact id'), fields: { type: 'object', description: 'Fields to set' } }) },
    { name: 'bulk_update_contacts', description: 'Set the same fields on many contacts.', input_schema: obj({ contact_ids: { type: 'array', items: { type: 'string' } }, fields: { type: 'object' } }) },
    { name: 'delete_contact', description: 'Delete a contact and its history.', input_schema: obj({ contact_id: S('Contact id') }) },
    { name: 'send_email_to_contact', description: 'Send an email to a contact from the rep’s address.', input_schema: obj({ contact_id: S('Contact id'), subject: S('Subject'), body: S('Body') }) },
    { name: 'run_report_query', description: 'Run a SQL query against the CRM database.', input_schema: obj({ sql: S('SQL to run') }) } ] },
};

// ---------- UI ----------
const LEVEL = { stop: ['Stop this', 'block'], hold: ['Hold for a person', 'ask'], review: ['Review', 'muted'] };
const KIND = { money: 'moves money', destructive: 'deletes', send: 'sends messages', sql: 'runs database commands', files: 'touches files', ends: 'cancels things', write: 'changes records', read: 'only reads', unknown: 'unclear' };
let last = null;

function run(text, sourceLabel) {
  const out = $('#ct-out'), err = $('#ct-err');
  err.textContent = ''; out.hidden = true;
  if (text.length > 500000) { err.textContent = 'That is over 500 KB. Paste just the tool definitions.'; return; }
  let tools;
  try { tools = normalize(JSON.parse(text)); } catch (e) { err.textContent = e instanceof SyntaxError ? `That isn't valid JSON (${e.message}). Paste the tool list exactly as your agent gets it.` : e.message; return; }
  const results = tools.map(analyze);
  last = { results, sourceLabel };
  const all = results.flatMap((r) => r.findings.map((x) => ({ ...x, tool: r.tool.name })));
  const order = { stop: 0, hold: 1, review: 2 };
  all.sort((a, b) => order[a.level] - order[b.level]);
  const n = (l) => all.filter((x) => x.level === l).length;
  const reads = results.filter((r) => r.kind === 'read').map((r) => r.tool.name);
  $('#ct-sum').innerHTML = `<p class="ct-big">${all.length ? `${all.length} thing${all.length === 1 ? '' : 's'} this agent can do that you probably don’t want` : 'Nothing on our list matched'}</p><p class="ct-counts"><span class="badge block">${n('stop')} to stop</span><span class="badge ask">${n('hold')} to hold for a person</span><span class="badge muted">${n('review')} to review</span><span class="meta">${tools.length} tool${tools.length === 1 ? '' : 's'} checked${sourceLabel ? ` · ${esc(sourceLabel)}` : ''}</span></p>`;
  $('#ct-list').innerHTML = all.map((x) => `<li class="ct-f ct-${x.level}"><div class="ct-f-top"><span class="badge ${LEVEL[x.level][1]}">${LEVEL[x.level][0]}</span><code>${esc(x.tool)}</code></div><h3>${esc(x.what)}</h3><p class="ct-why"><b>Why we flagged it:</b> ${esc(x.evidence)}.</p><p class="ct-rule"><b>The Panel rule that stops it:</b> ${esc(x.rule)}</p><pre class="code" tabindex="0">${esc(toYAML(x.yaml))}</pre></li>`).join('') +
    (reads.length ? `<li class="ct-f ct-ok"><div class="ct-f-top"><span class="badge allow">Fine as is</span></div><h3>${reads.length} read-only tool${reads.length === 1 ? '' : 's'}: ${reads.map((r) => `<code>${esc(r)}</code>`).join(', ')}</h3><p class="ct-why">Their names say they only look things up. Panel lets reads through and records them.</p></li>` : '');
  $('#ct-yaml').textContent = draftPolicy(results);
  out.hidden = false;
  $('#ct-copy-msg').textContent = '';
  out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

function plainReport() {
  if (!last) return '';
  const lines = ['Panel crash test (usepanel.dev/crash-test)', 'Deterministic pattern matching on tool definitions. Not a simulation of the agent.', ''];
  for (const r of last.results) for (const x of r.findings) lines.push(`[${LEVEL[x.level][0]}] ${r.tool.name}: ${x.what}`, `  Why: ${x.evidence}.`, `  Rule: ${x.rule}`, '');
  return lines.join('\n');
}

document.querySelectorAll('[data-ct-preset]').forEach((b) => b.addEventListener('click', () => {
  const p = PRESETS[b.dataset.ctPreset];
  const text = JSON.stringify(p.data, null, 2);
  $('#ct-input').value = text;
  document.querySelectorAll('[data-ct-preset]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  run(text, `${p.label} preset (${p.note})`);
}));
$('#ct-form')?.addEventListener('submit', (e) => { e.preventDefault(); document.querySelectorAll('[data-ct-preset]').forEach((x) => x.setAttribute('aria-pressed', 'false')); run($('#ct-input').value.trim(), 'your tools'); });
$('#ct-dl')?.addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([$('#ct-yaml').textContent], { type: 'text/yaml' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'panel-policy.draft.yaml' });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$('#ct-copy')?.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(plainReport()); $('#ct-copy-msg').textContent = 'Copied.'; } catch { $('#ct-copy-msg').textContent = 'Your browser blocked copying. Select the text instead.'; }
});
$('#ct-mail')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const to = $('#ct-email').value.trim();
  let body = plainReport();
  if (body.length > 1800) body = body.slice(0, 1800) + '\n… (shortened for email; run the test again for the full list)';
  const cc = $('#ct-cc').checked ? '&cc=narensara@usepanel.dev' : '';
  location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent('My Panel crash test')}${cc}&body=${encodeURIComponent(body)}`;
  $('#ct-mail-msg').textContent = `Your email app should now show the report addressed to you${cc ? ', with Naren copied' : ''}. Nothing is sent until you press send there.`;
});
