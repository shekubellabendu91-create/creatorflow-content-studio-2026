'use strict';

// Revenue dashboard: sample figures are synthetic and never written to the live ledger.
// Live entries are self-reported until a trusted payment-provider webhook verifies them.
(function initCreatorFlowRevenue() {
  const root = document.getElementById('revenue-dashboard');
  if (!root) return;
  const $ = (id) => root.querySelector('#' + id);
  const demoButton = $('revenue-demo-mode');
  const liveButton = $('revenue-live-mode');
  const form = $('revenue-entry-form');
  const notice = $('revenue-notice');
  const tableBody = $('revenue-transactions');
  const demoRows = [
    { id:'sample-1', product_name:'Starter Content Pack', amount_minor:500, currency:'USD', payment_status:'paid', verification_status:'DEMO SAMPLE', payment_provider:'Sample checkout', customer_email:'creator@example.test', occurred_at:'2026-12-05T10:00:00Z' },
    { id:'sample-2', product_name:'Creator Content Package', amount_minor:1500, currency:'USD', payment_status:'paid', verification_status:'DEMO SAMPLE', payment_provider:'Sample checkout', customer_email:'agency@example.test', occurred_at:'2026-12-08T14:30:00Z' },
    { id:'sample-3', product_name:'Launch Pack', amount_minor:8900, currency:'USD', payment_status:'pending', verification_status:'DEMO SAMPLE', payment_provider:'Sample checkout', customer_email:'buyer@example.test', occurred_at:'2026-12-11T09:15:00Z' }
  ];
  let mode = 'demo';
  let liveRows = [];

  const money = (minor, currency) => new Intl.NumberFormat('en-US', { style:'currency', currency:currency || 'USD' }).format((Number(minor) || 0) / 100);\n  const moneyByCurrency = (rows) => { const sums = {}; rows.forEach(r => { const c = r.currency || 'USD'; sums[c] = (sums[c] || 0) + (r.transaction_type === 'refund' ? -1 : 1) * Number(r.amount_minor || 0); }); return Object.entries(sums).map(([c,v]) => money(v,c)).join(' · ') || money(0,'USD'); };
  const date = (value) => new Date(value).toLocaleDateString();
  const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function render(rows) {
    const paid = rows.filter(r => r.payment_status === 'paid');
    const pending = rows.filter(r => r.payment_status === 'pending');
    const verified = paid.filter(r => r.verification_status === 'provider_verified');
    const total = (list) => list.reduce((sum, r) => sum + (r.transaction_type === 'refund' ? -1 : 1) * Number(r.amount_minor || 0), 0);
    $('revenue-total').textContent = money(total(paid), 'USD');
    $('revenue-count').textContent = String(paid.length);
    $('revenue-pending').textContent = money(total(pending), 'USD');
    $('revenue-verified').textContent = money(total(verified), 'USD');
    $('revenue-mode-label').textContent = mode === 'demo' ? 'DEMO DATA — NOT REAL SALES' : 'LIVE LEDGER — MANUAL ENTRIES ARE SELF-REPORTED';
    tableBody.innerHTML = rows.length ? rows.slice().sort((a,b)=>new Date(b.occurred_at)-new Date(a.occurred_at)).map(r => '<tr><td>'+escape(r.product_name)+'</td><td>'+money(r.amount_minor,r.currency)+'</td><td>'+escape(r.payment_status)+'</td><td>'+escape(r.verification_status)+'</td><td>'+escape(r.payment_provider)+'</td><td>'+date(r.occurred_at)+'</td></tr>').join('') : '<tr><td colspan="6">No live transactions recorded yet.</td></tr>';
    form.hidden = mode !== 'live';
  }
  function setMode(next) {
    mode = next;
    demoButton.setAttribute('aria-pressed', String(mode === 'demo'));
    liveButton.setAttribute('aria-pressed', String(mode === 'live'));
    notice.textContent = mode === 'demo'
      ? 'These invented sample transactions are for interface testing only. They are not customers, orders, payments, revenue or business-performance evidence.'
      : 'Live ledger selected. Entries you add are self-reported and are not processor-confirmed. Only a verified provider webhook can mark a transaction provider_verified.';
    render(mode === 'demo' ? demoRows : liveRows);
  }
  async function loadLive() {
    const cloud = window.CreatorFlowCloud;
    if (!cloud || !cloud.isConfigured()) throw new Error('Cloud database is not configured.');
    const user = await cloud.currentUser();
    if (!user) throw new Error('Sign in to CreatorFlow cloud before opening the live revenue ledger.');
    const { data, error } = await window.supabase.createClient(
      window.CREATORFLOW_SUPABASE_CONFIG.url,
      window.CREATORFLOW_SUPABASE_CONFIG.publishableKey,
      { auth: { persistSession:true, autoRefreshToken:true, detectSessionInUrl:true } }
    ).from('revenue_transactions')
      .select('id,product_name,transaction_type,amount_minor,currency,payment_status,verification_status,payment_provider,customer_email,occurred_at')
      .order('occurred_at', { ascending:false }).limit(250);
    if (error) throw error;
    liveRows = data || [];
    render(liveRows);
  }
  demoButton.addEventListener('click', () => setMode('demo'));
  liveButton.addEventListener('click', async () => {
    setMode('live');
    try { await loadLive(); }
    catch (error) { notice.textContent = error.message || 'Could not load live revenue records.'; render([]); }
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (mode !== 'live') return;
    try {
      const cloud = window.CreatorFlowCloud;
      const user = await cloud.currentUser();
      if (!user) throw new Error('Sign in before recording a transaction.');
      const amount = Math.round(Number($('revenue-amount').value) * 100);
      if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('Enter a valid amount greater than zero.');
      const payload = {
        user_id:user.id,
        product_name:$('revenue-product').value.trim().slice(0,120),
        transaction_type:'sale',
        amount_minor:amount,
        currency:$('revenue-currency').value,
        payment_status:$('revenue-status').value,
        verification_status:'self_reported',
        payment_provider:'manual',
        customer_email:$('revenue-customer').value.trim().slice(0,254) || null,
        notes:$('revenue-notes').value.trim().slice(0,500) || null
      };
      const { data, error } = await window.supabase.createClient(
        window.CREATORFLOW_SUPABASE_CONFIG.url,
        window.CREATORFLOW_SUPABASE_CONFIG.publishableKey,
        { auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true} }
      ).from('revenue_transactions').insert(payload).select().single();
      if (error) throw error;
      liveRows.unshift(data);
      form.reset();
      notice.textContent = 'Saved as a self-reported record. It is not payment-provider verified.';
      render(liveRows);
    } catch (error) { notice.textContent = error.message || 'Could not save this transaction.'; }
  });
  setMode('demo');
})();