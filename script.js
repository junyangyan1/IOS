function formatMoney(num) {
  if (Number.isNaN(num) || !Number.isFinite(num)) return '—';
  return (Math.round(num * 100) / 100).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function parsePositiveNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}

// 复利计算器
document.getElementById('compound-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const principal = parsePositiveNumber(document.getElementById('principal').value);
  const ratePct = parsePositiveNumber(document.getElementById('rate').value);
  const freq = parsePositiveNumber(document.getElementById('frequency').value);
  const years = parsePositiveNumber(document.getElementById('years').value);
  const out = document.getElementById('compound-result');

  if ([principal, ratePct, freq, years].some(Number.isNaN) || freq === 0) {
    out.innerHTML = '<span class="error">请输入有效的数值（复利次数需大于 0）。</span>';
    return;
  }

  const r = ratePct / 100;
  const periods = freq * years;
  const amount = principal * Math.pow(1 + r / freq, periods);
  const interest = amount - principal;

  out.innerHTML = `
    <div>${t('compound.result.total')}：<span class="value">¥${formatMoney(amount)}</span></div>
    <div>${t('compound.result.interest')}：<span class="value">¥${formatMoney(interest)}</span></div>
    <div class="muted">${t('compound.result.params')}：${currentLang==='zh' ? `本金 ¥${formatMoney(principal)} · 年利率 ${ratePct}% · 每年复利 ${freq} 次 · ${years} 年` : `Principal ¥${formatMoney(principal)} · Annual ${ratePct}% · ${freq}/year · ${years} years`}</div>
  `;
});

// 房贷利率计算器
document.getElementById('mortgage-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const principal = parsePositiveNumber(document.getElementById('loanAmount').value);
  const years = parsePositiveNumber(document.getElementById('loanYears').value);
  const ratePct = parsePositiveNumber(document.getElementById('loanRate').value);
  const method = document.getElementById('repayMethod').value;
  const out = document.getElementById('mortgage-result');

  if ([principal, years, ratePct].some(Number.isNaN) || years <= 0) {
    out.innerHTML = '<span class="error">请输入有效的数值（年限需大于 0）。</span>';
    return;
  }

  const months = Math.round(years * 12);
  const rm = ratePct / 100 / 12; // 月利率

  if (method === 'equal_payment') {
    // 等额本息：每月相同
    const monthly = principal * rm * Math.pow(1 + rm, months) / (Math.pow(1 + rm, months) - 1);
    const totalRepay = monthly * months;
    const totalInterest = totalRepay - principal;
    out.innerHTML = `
      <div>${t('mortgage.result.monthly')}：<span class="value">¥${formatMoney(monthly)}</span></div>
      <div>${t('mortgage.result.total')}：<span class="value">¥${formatMoney(totalRepay)}</span></div>
      <div>${t('mortgage.result.interest')}：<span class="value">¥${formatMoney(totalInterest)}</span></div>
      <div class="muted">${currentLang==='zh' ? `参数：贷款 ¥${formatMoney(principal)} · ${years} 年 · 年利率 ${ratePct}% · 等额本息` : `Params: Loan ¥${formatMoney(principal)} · ${years} years · ${ratePct}% annual · Equal payment`}</div>
    `;
  } else {
    // 等额本金：每月本金固定，利息递减
    const principalPerMonth = principal / months;
    let totalRepay = 0;
    let firstMonth = 0;
    let lastMonth = 0;
    for (let i = 0; i < months; i++) {
      const remaining = principal - principalPerMonth * i;
      const interest = remaining * rm;
      const payment = principalPerMonth + interest;
      totalRepay += payment;
      if (i === 0) firstMonth = payment;
      if (i === months - 1) lastMonth = payment;
    }
    const totalInterest = totalRepay - principal;
    out.innerHTML = `
      <div>${t('mortgage.result.firstMonth')}：<span class="value">¥${formatMoney(firstMonth)}</span></div>
      <div>${t('mortgage.result.lastMonth')}：<span class="value">¥${formatMoney(lastMonth)}</span></div>
      <div>${t('mortgage.result.total')}：<span class="value">¥${formatMoney(totalRepay)}</span></div>
      <div>${t('mortgage.result.interest')}：<span class="value">¥${formatMoney(totalInterest)}</span></div>
      <div class="muted">${currentLang==='zh' ? `参数：贷款 ¥${formatMoney(principal)} · ${years} 年 · 年利率 ${ratePct}% · 等额本金` : `Params: Loan ¥${formatMoney(principal)} · ${years} years · ${ratePct}% annual · Equal principal`}</div>
    `;
  }
});

// 反推计算器（定投期末总额）
document.getElementById('reverse-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const pmt = parsePositiveNumber(document.getElementById('pmt').value);
  const years = parsePositiveNumber(document.getElementById('yearsReverse').value);
  const ratePct = parsePositiveNumber(document.getElementById('rateReverse').value);
  const out = document.getElementById('reverse-result');

  if ([pmt, years, ratePct].some(Number.isNaN) || years <= 0) {
    out.innerHTML = '<span class="error">请输入有效的数值（年限需大于 0）。</span>';
    return;
  }

  const months = Math.round(years * 12);
  const rm = ratePct / 100 / 12; // 月利率
  let fv;
  if (rm === 0) {
    fv = pmt * months;
  } else {
    // 每月末投入的普通年金终值
    fv = pmt * (Math.pow(1 + rm, months) - 1) / rm;
  }

  out.innerHTML = `
    <div>${t('reverse.result.fv')}：<span class="value">¥${formatMoney(fv)}</span></div>
    <div>${t('reverse.result.totalInvest')}：<span class="value">¥${formatMoney(pmt * months)}</span></div>
    <div class="muted">${currentLang==='zh' ? `参数：每月 ¥${formatMoney(pmt)} · ${years} 年 · 年利率 ${ratePct}% · 每月末投入` : `Params: Monthly ¥${formatMoney(pmt)} · ${years} years · ${ratePct}% annual · End of month`}</div>
  `;
});

// Initialize language after DOM ready
document.addEventListener('DOMContentLoaded', initLang);
// --- i18n setup ---
const i18n = {
  zh: {
    'meta.title': '帮助与计算器 | Wealthcalc',
    'header.logo': 'Wealthcalc 帮助中心',
    'nav.pay': '支付问题',
    'nav.calc': '计算器',
    'lang.label': '语言',
    'hero.title': '常见问题与金融计算工具',
    'hero.subtitle': '涵盖支付失败排查、退款指引，以及复利、房贷与定投反推计算器。',
    'pay.title': '一、支付相关问题',
    'pay.failure.title': '1. 支付失败怎么办',
    'pay.failure.intro': '当遇到支付失败的情况，可以按照以下步骤排查和解决：',
    'pay.failure.item1': '<strong>检查支付信息：</strong>确认支付账户余额是否充足，银行卡是否过期、被冻结，输入的卡号、密码、验证码等信息是否正确。',
    'pay.failure.item2': '<strong>网络问题排查：</strong>查看网络连接是否稳定，可尝试切换网络（如从 Wi‑Fi 切换到移动数据）后重新支付。',
    'pay.failure.item3': '<strong>支付平台问题：</strong>可能是支付平台系统故障，可稍后再试，或更换其他支付方式（如从微信支付换成支付宝支付）。',
    'pay.failure.item4': '<strong>联系客服：</strong>如果以上方法都无法解决，及时联系商家客服或支付平台客服，提供支付时间、金额、订单号等信息，让其协助处理。',
    'pay.refund.title': '2. 如何申请退款',
    'pay.refund.body': '请从苹果应用商店的官方渠道退款。',
    'calc.title': '二、计算器使用问题',
    'btn.calculate': '计算',
    // Compound
    'compound.title': '1. 复利计算器',
    'compound.muted': '用于计算本金在一定利率下，经过若干周期复利后的本息和。',
    'compound.fields.principal': '本金（元）',
    'compound.fields.rate': '年利率（%）',
    'compound.fields.frequency': '每年复利次数',
    'compound.fields.years': '投资年限（年）',
    'compound.freq.1': '每年 1 次',
    'compound.freq.2': '每年 2 次（半年复利）',
    'compound.freq.4': '每年 4 次（季度复利）',
    'compound.freq.12': '每年 12 次（每月复利）',
    'compound.hint': '公式：本息和 = 本金 × (1 + 年利率/复利次数)<sup>复利次数×年限</sup>',
    'compound.result.total': '本息和',
    'compound.result.interest': '累计利息',
    'compound.result.params': '参数',
    // Mortgage
    'mortgage.title': '2. 房贷利率计算器',
    'mortgage.muted': '用于计算房贷月供金额、总利息等。',
    'mortgage.fields.loanType': '贷款类型',
    'mortgage.loanType.commercial': '商业贷款',
    'mortgage.loanType.fund': '公积金贷款',
    'mortgage.loanType.mix': '组合贷款',
    'mortgage.fields.loanAmount': '贷款金额（元）',
    'mortgage.fields.loanYears': '贷款期限（年）',
    'mortgage.fields.loanRate': '年利率（%）',
    'mortgage.fields.repayMethod': '还款方式',
    'mortgage.repay.equal_payment': '等额本息',
    'mortgage.repay.equal_principal': '等额本金',
    'mortgage.hint': '等额本息：每月还款相同；等额本金：每月本金相同、利息递减。',
    'mortgage.result.monthly': '每月月供',
    'mortgage.result.total': '总还款',
    'mortgage.result.interest': '总利息',
    'mortgage.result.firstMonth': '首月月供',
    'mortgage.result.lastMonth': '末月月供',
    // Reverse
    'reverse.title': '3. 反推计算器（定投期末总额）',
    'reverse.muted': '根据每月定投金额、期限与利率，计算期末总资产金额。',
    'reverse.fields.pmt': '每月定投金额（元）',
    'reverse.fields.years': '定投期限（年）',
    'reverse.fields.rate': '年利率（%）',
    'reverse.hint': '公式（每月末投入）：期末总额 = 每月金额 × [((1 + 月利率)<sup>期数</sup> − 1) ÷ 月利率]',
    'reverse.result.fv': '期末总资产',
    'reverse.result.totalInvest': '总投入',
    // Summary & footer
    'summary.title': '总结',
    'summary.body': '支付相关问题中，支付失败可从支付信息、网络、平台等方面排查，退款申请需根据不同场景按对应流程操作。各类计算器使用的关键是明确所需参数并正确输入：复利计算器算本息和，房贷计算器算月供与总利息，反推计算器用于由定投参数计算期末总额。',
    'footer.text': '© 2025 Wealthcalc · 本页面结果仅供参考，实际以平台/银行为准。',
    // placeholders
    'ph.principal': '例如 10000',
    'ph.rate': '例如 5',
    'ph.years': '例如 3',
    'ph.loanAmount': '例如 1000000',
    'ph.loanYears': '例如 20',
    'ph.loanRate': '例如 4.9',
    'ph.pmt': '例如 5000',
    'ph.yearsReverse': '例如 20',
    'ph.rateReverse': '例如 4.9',
  },
  en: {
    'meta.title': 'Help & Calculators | Wealthcalc',
    'header.logo': 'Wealthcalc Help Center',
    'nav.pay': 'Payment Issues',
    'nav.calc': 'Calculators',
    'lang.label': 'Language',
    'hero.title': 'Common Questions & Financial Calculators',
    'hero.subtitle': 'Includes payment troubleshooting, refund guidance, and compound, mortgage, and SIP calculators.',
    'pay.title': 'I. Payment Issues',
    'pay.failure.title': '1. What to do if payment fails',
    'pay.failure.intro': 'If payment fails, follow these steps to troubleshoot:',
    'pay.failure.item1': '<strong>Verify payment info:</strong> Check balance, card validity or freeze status, and confirm card number, password, and verification code are correct.',
    'pay.failure.item2': '<strong>Check your network:</strong> Ensure a stable connection; try switching from Wi‑Fi to mobile data and pay again.',
    'pay.failure.item3': '<strong>Payment platform issues:</strong> The platform may be down; try later or switch methods (e.g., from WeChat Pay to Alipay).',
    'pay.failure.item4': '<strong>Contact support:</strong> Provide time, amount, and order number to the merchant or payment platform for assistance.',
    'pay.refund.title': '2. How to request a refund',
    'pay.refund.body': 'Please request a refund via the official Apple App Store channel.',
    'calc.title': 'II. Calculator Usage',
    'btn.calculate': 'Calculate',
    // Compound
    'compound.title': '1. Compound Interest Calculator',
    'compound.muted': 'Calculates future value with compound interest over specified periods.',
    'compound.fields.principal': 'Principal (¥)',
    'compound.fields.rate': 'Annual Rate (%)',
    'compound.fields.frequency': 'Compounds per Year',
    'compound.fields.years': 'Years',
    'compound.freq.1': '1 per year',
    'compound.freq.2': '2 per year (semiannual)',
    'compound.freq.4': '4 per year (quarterly)',
    'compound.freq.12': '12 per year (monthly)',
    'compound.hint': 'Formula: FV = P × (1 + r/m)<sup>m×t</sup>',
    'compound.result.total': 'Future Value',
    'compound.result.interest': 'Total Interest',
    'compound.result.params': 'Params',
    // Mortgage
    'mortgage.title': '2. Mortgage Calculator',
    'mortgage.muted': 'Calculates monthly payment and total interest.',
    'mortgage.fields.loanType': 'Loan Type',
    'mortgage.loanType.commercial': 'Commercial',
    'mortgage.loanType.fund': 'Fund',
    'mortgage.loanType.mix': 'Mixed',
    'mortgage.fields.loanAmount': 'Loan Amount (¥)',
    'mortgage.fields.loanYears': 'Loan Term (years)',
    'mortgage.fields.loanRate': 'Annual Rate (%)',
    'mortgage.fields.repayMethod': 'Repayment Method',
    'mortgage.repay.equal_payment': 'Equal payment (annuity)',
    'mortgage.repay.equal_principal': 'Equal principal',
    'mortgage.hint': 'Equal payment: same monthly; Equal principal: principal fixed, interest decreases.',
    'mortgage.result.monthly': 'Monthly Payment',
    'mortgage.result.total': 'Total Repayment',
    'mortgage.result.interest': 'Total Interest',
    'mortgage.result.firstMonth': 'First Month',
    'mortgage.result.lastMonth': 'Last Month',
    // Reverse
    'reverse.title': '3. SIP Calculator (final value)',
    'reverse.muted': 'Computes final asset value for monthly investments.',
    'reverse.fields.pmt': 'Monthly Investment (¥)',
    'reverse.fields.years': 'Years',
    'reverse.fields.rate': 'Annual Rate (%)',
    'reverse.hint': 'Formula (end of month): FV = PMT × [((1 + i)<sup>n</sup> − 1) ÷ i]',
    'reverse.result.fv': 'Final Value',
    'reverse.result.totalInvest': 'Total Invested',
    // Summary & footer
    'summary.title': 'Summary',
    'summary.body': 'For payment failures, check info, network, and platform; use official channels for refunds. For calculators, enter correct parameters: compound for future value, mortgage for monthly/interest totals, and SIP for final value.',
    'footer.text': '© 2025 Wealthcalc · Results for reference only. Bank/platform prevail.',
    // placeholders
    'ph.principal': 'e.g., 10000',
    'ph.rate': 'e.g., 5',
    'ph.years': 'e.g., 3',
    'ph.loanAmount': 'e.g., 1000000',
    'ph.loanYears': 'e.g., 20',
    'ph.loanRate': 'e.g., 4.9',
    'ph.pmt': 'e.g., 5000',
    'ph.yearsReverse': 'e.g., 20',
    'ph.rateReverse': 'e.g., 4.9',
  },
};

let currentLang = 'zh';
function t(key) {
  return (i18n[currentLang] && i18n[currentLang][key]) || (i18n.zh && i18n.zh[key]) || key;
}

function applyTranslations() {
  // Document title & html lang
  document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
  const titleEl = document.querySelector('title[data-i18n]');
  if (titleEl) titleEl.textContent = t(titleEl.getAttribute('data-i18n'));

  // Text nodes via data-i18n
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (!key || el.tagName.toLowerCase() === 'title') return;
    const html = t(key);
    // Some entries intentionally contain HTML (like <sup>)
    el.innerHTML = html;
  });

  // Placeholders
  const phMap = [
    ['principal', 'ph.principal'],
    ['rate', 'ph.rate'],
    ['years', 'ph.years'],
    ['loanAmount', 'ph.loanAmount'],
    ['loanYears', 'ph.loanYears'],
    ['loanRate', 'ph.loanRate'],
    ['pmt', 'ph.pmt'],
    ['yearsReverse', 'ph.yearsReverse'],
    ['rateReverse', 'ph.rateReverse'],
  ];
  phMap.forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (el) el.placeholder = t(key);
  });
}

function initLang() {
  const saved = localStorage.getItem('wealthcalc-lang');
  if (saved) currentLang = saved;
  else {
    const navLang = navigator.language || navigator.userLanguage || 'zh';
    currentLang = navLang.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  }
  const select = document.getElementById('lang-switch');
  if (select) {
    select.value = currentLang;
    select.addEventListener('change', () => {
      currentLang = select.value;
      localStorage.setItem('wealthcalc-lang', currentLang);
      applyTranslations();
      // Re-render results in current language if any were displayed
      rerenderAllResults();
    });
  }
  applyTranslations();
}

function rerenderAllResults() {
  // Trigger a synthetic submit to recompute with labels in the current language
  // Only if fields are filled; otherwise skip
  const compoundOut = document.getElementById('compound-result');
  if (compoundOut && compoundOut.innerHTML.trim()) {
    document.getElementById('compound-form').dispatchEvent(new Event('submit'));
  }
  const mortgageOut = document.getElementById('mortgage-result');
  if (mortgageOut && mortgageOut.innerHTML.trim()) {
    document.getElementById('mortgage-form').dispatchEvent(new Event('submit'));
  }
  const reverseOut = document.getElementById('reverse-result');
  if (reverseOut && reverseOut.innerHTML.trim()) {
    document.getElementById('reverse-form').dispatchEvent(new Event('submit'));
  }
}