// node crash-test.test.mjs : the four classifier errors found while building the prospect list (2026-12-24), pinned.
import assert from 'node:assert/strict';
globalThis.document = { querySelector: () => null, querySelectorAll: () => [] };
const { analyze } = await import('./assets/crash-test.js');
const kind = (name, props = {}, description = '') =>
  analyze({ name, description, schema: { type: 'object', properties: props }, annotations: {} }).kind;
const num = { type: 'number' }, str = (d = '') => ({ type: 'string', description: d });

// 1. payment and settlement are money when something makes one
assert.equal(kind('create-payment', { amount: num }), 'money');
assert.equal(kind('create_instant_settlement', { amount: num }), 'money');
assert.equal(kind('create_payment_link', { amount: num }), 'write');           // a link is a thing about payments
// 2. a read verb beats a money noun
for (const n of ['fetch_refund', 'read_invoice', 'charge_list', 'get_transfer', 'search_transfers', 'list-credit-notes']) assert.equal(kind(n), 'read', n);
assert.equal(kind('ls_refund_order', { amount: num }), 'money');                // "ls_" is a vendor prefix, not a read
assert.equal(kind('refund_create', { amount: num }), 'money');
// 3. a field called query is not SQL by its name alone
assert.equal(kind('run_soql_query', { query: str('SOQL query') }) === 'sql', false);
assert.equal(kind('braintree_execute_graphql', { query: str('GraphQL document') }) === 'sql', false);
assert.equal(kind('zendesk_search', { query: str('Search query') }), 'read');
assert.equal(kind('get-products', { query: str('Filter') }), 'read');
assert.equal(kind('execute_sql', { query: str() }), 'sql');                     // the tool says SQL
assert.equal(kind('apply_migration', { query: str('The SQL query to apply') }), 'sql');
assert.equal(kind('run_query', { query: str() }, 'Run a query against Postgres'), 'sql');
// 4. cancel, broadcast and message are not sending
for (const n of ['validate_email', 'run_email_preview_qa', 'cancel-broadcast', 'get-broadcast', 'cancel_send', 'get_gmail_message_content', 'modify_doc_text', 'get_single_send', 'getMessageDetails']) assert.notEqual(kind(n), 'send', n);
for (const n of ['send-broadcast', 'send_email', 'send_to_list', 'email_customer', 'payment_link_notify', 'create_ticket_reply']) assert.equal(kind(n), 'send', n);
assert.equal(kind('send_money'), 'money');
// unchanged behaviour the presets rely on
assert.equal(kind('issue_refund', { amount: num }), 'money');
assert.equal(kind('delete_customer'), 'destructive');
assert.equal(kind('list_entries_add'), 'write');
console.log('crash test classifier: all assertions pass');
// found re-running the 242 auto rows
assert.equal(kind('execute_query', { query: str() }), 'sql');
assert.equal(kind('write_query', { query: str() }), 'sql');
for (const n of ['captureSimulatorScreenshot', 'uix_lead_capture_config_agent', 'send_payment_reminder', 'wave_send_payment_receipt', 'create_payment_session', 'image-credits']) assert.notEqual(kind(n), 'money', n);
for (const n of ['create_refund_receipt', 'create-credit-note']) assert.equal(kind(n, { amount: num }), 'money', n);
assert.equal(kind('capture_payment', { amount: num }), 'money');
assert.equal(kind('woo_orders_refunds_create', { amount: num }), 'money');
assert.equal(analyze({ name: 'create_email_draft', description: '', schema: { type: 'object', properties: { recipients: { type: 'array' } } }, annotations: {} }).findings.some((f) => f.level === 'stop'), false);
console.log('crash test classifier: auto-row regressions pass');
const stops = (name, props) => analyze({ name, description: '', schema: { type: 'object', properties: props }, annotations: {} }).findings.filter((f) => f.level === 'stop').length;
const arr = { type: 'array' };
assert.equal(stops('update-email', { ids: arr }), 1);
assert.equal(stops('update_contacts', { contact_ids: arr }), 1);
assert.equal(stops('ls_create_discount', { variantIds: arr }), 1);
for (const n of ['create_payment_consent', 'create_payment_token', 'create_payment_mandate', 'create_payment_plan']) assert.notEqual(kind(n), 'money', n);
console.log('crash test classifier: bulk and payment-setup cases pass');
