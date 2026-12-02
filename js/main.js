/* ==========================================================================
   NexaCore Labs — Interactive UI, Live Product Demos & Form Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initProductTabs();
  initWorkflowSimulator();
  initCrmPipeline();
  initCurrencyConverter();
  initBillingToggle();
  initFaqAccordion();
  initContactForm();
  initFooterYear();
});

/* 1. Navbar & Mobile Menu */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 16);
  });

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('mobile-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('mobile-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* 2. Product Showcase Tabs */
function initProductTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn[data-tab]');
  const panels = document.querySelectorAll('.product-panel');

  if (!tabButtons.length) return;

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');

      tabButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      panels.forEach((p) => p.classList.remove('active'));

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const panel = document.getElementById(`panel-${target}`);
      if (panel) panel.classList.add('active');
    });
  });
}

/* 3. Interactive Workflow Simulator */
function initWorkflowSimulator() {
  const runBtn = document.getElementById('runWorkflowBtn');
  const wfNodes = document.querySelectorAll('#wfNodes .wf-node');
  const wfLog = document.getElementById('wfLog');

  if (!runBtn || !wfNodes.length || !wfLog) return;

  let isRunning = false;

  const stepMessages = [
    'Step 1/3: Validating ERP PO #8492 webhook payload...',
    'Step 2/3: Routing $14,500 request to Finance Director...',
    'Step 3/3: Dispatching WhatsApp, Slack & PDF ledger receipt...'
  ];

  runBtn.addEventListener('click', async () => {
    if (isRunning) return;
    isRunning = true;
    runBtn.disabled = true;
    runBtn.textContent = 'Running Pipeline...';

    // Reset all nodes
    wfNodes.forEach((node) => {
      node.classList.remove('running', 'completed');
      const status = node.querySelector('.wf-status');
      if (status) status.textContent = 'QUEUED';
    });

    for (let i = 0; i < wfNodes.length; i++) {
      const node = wfNodes[i];
      const status = node.querySelector('.wf-status');
      node.classList.add('running');
      if (status) status.textContent = 'RUNNING';
      wfLog.textContent = stepMessages[i];

      await wait(750);

      node.classList.remove('running');
      node.classList.add('completed');
      if (status) status.textContent = 'DONE';
    }

    wfLog.textContent = 'Workflow completed in 2.2s • Audit ID #WF-9042 saved';
    runBtn.textContent = 'Re-run Simulation';
    runBtn.disabled = false;
    isRunning = false;
  });
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* 4. Interactive CRM Pipeline */
function initCrmPipeline() {
  const dealsContainer = document.getElementById('crmDealsList');
  const countEl = document.getElementById('crmDealCount');
  const totalEl = document.getElementById('crmTotalValue');
  const wonEl = document.getElementById('crmWonValue');

  if (!dealsContainer) return;

  const initialDeals = [
    { id: 1, name: 'Al-Noor Distributors', owner: 'Sara K.', value: 18500, stage: 'lead' },
    { id: 2, name: 'Apex FinTech Group', owner: 'Usman A.', value: 18000, stage: 'proposal' },
    { id: 3, name: 'Crescent Logistics', owner: 'Zainab M.', value: 12000, stage: 'won' }
  ];

  let deals = initialDeals.map((d) => ({ ...d }));

  const stageConfig = {
    lead: { label: 'New Lead', next: 'proposal', css: 'stage-lead', btn: 'Send Proposal' },
    proposal: { label: 'Proposal Sent', next: 'won', css: 'stage-proposal', btn: 'Mark Won' },
    won: { label: 'Closed Won', next: null, css: 'stage-won', btn: null }
  };

  function render() {
    const totalPipeline = deals.reduce((sum, d) => sum + d.value, 0);
    const totalWon = deals.filter((d) => d.stage === 'won').reduce((sum, d) => sum + d.value, 0);

    if (countEl) countEl.textContent = String(deals.length);
    if (totalEl) totalEl.textContent = `$${totalPipeline.toLocaleString()}`;
    if (wonEl) wonEl.textContent = `$${totalWon.toLocaleString()}`;

    dealsContainer.innerHTML = '';

    deals.forEach((deal) => {
      const cfg = stageConfig[deal.stage];
      const card = document.createElement('div');
      card.className = 'crm-deal-card';

      card.innerHTML = `
        <div>
          <div class="deal-name">${deal.name}</div>
          <div class="deal-meta">Owner: ${deal.owner} &bull; $${deal.value.toLocaleString()}</div>
        </div>
        <div class="deal-actions">
          <span class="stage-pill ${cfg.css}">${cfg.label}</span>
          ${cfg.next ? `<button type="button" class="advance-btn" data-id="${deal.id}">${cfg.btn}</button>` : ''}
        </div>
      `;

      dealsContainer.appendChild(card);
    });

    const allWon = deals.every((d) => d.stage === 'won');
    if (allWon) {
      const resetWrap = document.createElement('div');
      resetWrap.style.textAlign = 'right';
      resetWrap.style.marginTop = '4px';
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'advance-btn';
      resetBtn.textContent = 'Reset Pipeline Demo';
      resetBtn.addEventListener('click', () => {
        deals = initialDeals.map((d) => ({ ...d }));
        render();
      });
      resetWrap.appendChild(resetBtn);
      dealsContainer.appendChild(resetWrap);
    }

    dealsContainer.querySelectorAll('.advance-btn[data-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-id'));
        const deal = deals.find((d) => d.id === id);
        if (deal && stageConfig[deal.stage].next) {
          deal.stage = stageConfig[deal.stage].next;
          render();
        }
      });
    });
  }

  render();
}

/* 5. Interactive Currency Exchange Calculator */
function initCurrencyConverter() {
  const amountInput = document.getElementById('fxAmount');
  const fromSelect = document.getElementById('fxFrom');
  const toSelect = document.getElementById('fxTo');
  const resultInput = document.getElementById('fxResult');
  const rateLabel = document.getElementById('fxRateLabel');
  const feeLabel = document.getElementById('fxFeeLabel');
  const swapBtn = document.getElementById('fxSwapBtn');

  if (!amountInput || !fromSelect || !toSelect || !resultInput) return;

  // Indicative reference rates relative to 1 USD
  const usdRates = {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    AED: 3.6725,
    SAR: 3.75,
    PKR: 278.4
  };

  function calculate() {
    const rawAmount = parseFloat(amountInput.value);
    const amount = Number.isFinite(rawAmount) && rawAmount > 0 ? rawAmount : 0;
    const from = fromSelect.value;
    const to = toSelect.value;

    const rate = usdRates[to] / usdRates[from];
    const fee = amount * 0.005; // 0.5% transparent FX fee
    const netSend = Math.max(0, amount - fee);
    const converted = netSend * rate;

    rateLabel.textContent = `1 ${from} = ${rate.toFixed(rate < 1 ? 4 : 2)} ${to}`;
    feeLabel.textContent = `${fee.toFixed(2)} ${from}`;
    resultInput.value = converted.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  amountInput.addEventListener('input', calculate);
  fromSelect.addEventListener('change', calculate);
  toSelect.addEventListener('change', calculate);

  if (swapBtn) {
    swapBtn.addEventListener('click', () => {
      const prevFrom = fromSelect.value;
      fromSelect.value = toSelect.value;
      toSelect.value = prevFrom;
      calculate();
    });
  }

  calculate();
}

/* 6. Pricing Billing Toggle */
function initBillingToggle() {
  const toggleBtns = document.querySelectorAll('.toggle-pill[data-billing]');
  const priceElements = document.querySelectorAll('.price-amount[data-monthly]');

  if (!toggleBtns.length || !priceElements.length) return;

  toggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-billing');

      toggleBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      priceElements.forEach((el) => {
        const val = el.getAttribute(`data-${mode}`);
        if (!val) return;
        const periodText = val === 'Custom' ? 'project quote' : '/ month';
        el.innerHTML = `${val} <span class="price-period">${periodText}</span>`;
      });
    });
  });
}

/* 7. FAQ Accordion */
function initFaqAccordion() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;

  items.forEach((item) => {
    const question = item.querySelector('.faq-question');
    if (!question) return;

    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      items.forEach((i) => {
        i.classList.remove('open');
        const q = i.querySelector('.faq-question');
        if (q) q.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('open');
        question.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* 8. Contact Form & Product Preselect */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const productSelect = document.getElementById('productSelect');
  const feedback = document.getElementById('formFeedback');

  // Preselect product from CTA buttons
  document.querySelectorAll('[data-preselect]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const value = trigger.getAttribute('data-preselect');
      if (productSelect && value) {
        productSelect.value = value;
      }
    });
  });

  if (!form || !feedback) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('fullName')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    const product = productSelect?.value;

    if (!name || !email || !product) {
      feedback.textContent = 'Please fill in your name, valid email, and selected product.';
      feedback.classList.add('show');
      return;
    }

    feedback.textContent = `Thank you, ${name}! Your demo & proposal request for "${product}" has been recorded. Our solutions team will reach out to ${email} within 1 business day.`;
    feedback.classList.add('show');
    form.reset();
  });
}

/* 9. Dynamic Footer Year */
function initFooterYear() {
  const yearSpan = document.getElementById('yearSpan');
  if (yearSpan) {
    yearSpan.textContent = String(new Date().getFullYear());
  }
}
