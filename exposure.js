'use strict';

(function () {
  const sources = {
    osha: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.1000',
    niosh: 'https://www.cdc.gov/niosh/npg/pgintrod.html',
    mixtures: 'https://www.osha.gov/otm/section-2-health-hazards/chapter-1',
    controls: 'https://www.cdc.gov/niosh/hierarchy-of-controls/about/'
  };

  const copy = {
    title: ['Occupational exposure worksheet', 'کاربرگ مواجههٔ شغلی'],
    intro: ['Record a task and compare personal breathing-zone measurements with the occupational exposure limit (OEL) applicable to their sampling period.', 'فعالیت کاری را ثبت کنید و اندازه‌گیری ناحیهٔ تنفسی فرد را با حد مواجههٔ شغلی معتبر برای همان بازه مقایسه کنید.'],
    scope: ['Interpret the result for the recorded sample and limit. Assess other exposure routes, sampling uncertainty, work practices and legal compliance separately.', 'نتیجه را در چارچوب نمونه و حد ثبت‌شده تفسیر کنید. مسیرهای دیگر مواجهه، عدم قطعیت نمونه‌برداری، روش کار و انطباق قانونی را جداگانه بررسی کنید.'],
    context: ['Task and exposure conditions', 'فعالیت و شرایط مواجهه'],
    task: ['Task or work area', 'فعالیت یا محل کار'],
    duration: ['Task duration per occurrence (min)', 'مدت هر نوبت فعالیت (دقیقه)'],
    frequency: ['Frequency (for example 3 times per shift)', 'تناوب (مثلاً ۳ بار در هر شیفت)'],
    form: ['Physical form during task', 'شکل فیزیکی هنگام کار'],
    forms: {
      gas: ['Gas', 'گاز'], vapor: ['Vapor', 'بخار'], aerosol: ['Mist or aerosol', 'مه یا آئروسل'],
      dust: ['Dust', 'گردوغبار'], fume: ['Fume', 'دود فلزی یا فیوم'],
      liquid: ['Liquid', 'مایع'], solid: ['Solid', 'جامد'], multiple: ['Multiple or other', 'چند شکل یا سایر']
    },
    routes: ['Exposure routes', 'مسیرهای مواجهه'],
    routeNames: {
      inhalation: ['Inhalation', 'استنشاق'], skin: ['Skin contact or absorption', 'تماس یا جذب پوستی'],
      eye: ['Eye contact', 'تماس چشمی'], ingestion: ['Ingestion', 'بلع']
    },
    measurementTitle: ['Personal exposure measurement', 'اندازه‌گیری مواجههٔ فردی'],
    measurementIntro: ['Use the quantified result in the sampling report. Record full-period TWA, STEL and ceiling measurements separately. A value reported as below a detection or quantitation limit requires separate interpretation.', 'مقدار کمیِ گزارش نمونه‌برداری را وارد کنید. اندازه‌گیری‌های میانگین کل بازه، حد کوتاه‌مدت و حد سقفی را جداگانه ثبت کنید. مقادیر گزارش‌شده به‌صورت کمتر از حد تشخیص یا اندازه‌گیری کمی، تفسیر جداگانه می‌خواهند.'],
    substance: ['Substance and measured fraction, if applicable', 'ماده و در صورت ارتباط، کسر اندازه‌گیری‌شده'],
    registry: ['CAS number (if available)', 'شمارهٔ CAS (در صورت وجود)'],
    limitHeading: ['Applicable occupational exposure limit', 'حد معتبر مواجههٔ شغلی'],
    measurementHeading: ['Personal sampling result', 'نتیجهٔ نمونه‌برداری فردی'],
    scheme: ['Limit authority or scheme', 'مرجع یا نظام تعیین حد'],
    schemes: {
      iran: ['Iran Ministry of Health occupational exposure limits (IR OEL)', 'حدود مجاز مواجههٔ شغلی ایران · وزارت بهداشت'],
      osha: ['U.S. OSHA PEL · 29 CFR 1910.1000', 'حد مجاز OSHA آمریکا · 29 CFR 1910.1000'],
      niosh: ['U.S. NIOSH recommended limit (REL)', 'حد توصیه‌شدهٔ NIOSH آمریکا (REL)'],
      other: ['Other documented occupational limit', 'حد مستند مواجههٔ شغلی دیگر']
    },
    jurisdictions: {
      iran: ['Iran', 'ایران'], osha: ['U.S. federal general industry', 'صنعت عمومی تحت مقررات فدرال آمریکا'],
      niosh: ['U.S. recommendation', 'توصیهٔ ایالات متحده']
    },
    jurisdiction: ['Jurisdiction or scope of application', 'حوزهٔ اعتبار یا دامنهٔ کاربرد'],
    reference: ['Source document, table or entry', 'نام سند، جدول یا مدخل منبع'],
    edition: ['Edition or date checked', 'ویرایش منبع یا تاریخ بررسی'],
    url: ['Source link (optional)', 'پیوند منبع (اختیاری)'],
    iranUrl: ['Link to the applicable Iranian Ministry of Health publication', 'پیوند سند معتبر حدود مواجههٔ وزارت بهداشت ایران'],
    limit: ['Limit concentration', 'غلظت حد مواجهه'],
    measured: ['Measured concentration', 'غلظت اندازه‌گیری‌شده'],
    unit: ['Concentration unit', 'واحد غلظت'],
    kinds: {
      twa: ['TWA · time-weighted average', 'TWA · میانگین وزنی زمانی'],
      stel: ['STEL · short-term average', 'STEL · میانگین کوتاه‌مدت'],
      ceiling: ['Ceiling · instantaneous maximum', 'حد سقفی · بیشینهٔ لحظه‌ای'],
      timedCeiling: ['Ceiling · source-defined sampling interval', 'حد سقفی · بازهٔ نمونه‌برداری تعیین‌شده در منبع']
    },
    limitKind: ['Limit type', 'نوع حد مواجهه'],
    sampleKind: ['Measurement type', 'نوع اندازه‌گیری'],
    limitMinutes: ['Averaging interval required by source (min)', 'بازهٔ موردنیاز منبع (دقیقه)'],
    sampleMinutes: ['Measurement averaging interval (min)', 'بازهٔ میانگین‌گیری اندازه‌گیری (دقیقه)'],
    sampleType: ['Sampling location', 'محل نمونه‌برداری'],
    sampleTypes: {
      personal: ['Personal breathing zone', 'ناحیهٔ تنفسی فرد'],
      area: ['Area or fixed-point sample', 'نمونهٔ محیطی یا نقطهٔ ثابت'],
      other: ['Other or unknown', 'سایر یا نامشخص']
    },
    sampleReference: ['Sampling report or method identifier', 'شناسهٔ گزارش یا روش نمونه‌برداری'],
    sampleWindow: ['Anonymized worker-and-shift identifier for combined exposure (optional)', 'شناسهٔ غیرشخصیِ فرد و شیفت برای مواجههٔ توأم (اختیاری)'],
    verified: ['I checked the analyte, sampled fraction, units, sampling method, and that this result represents the period and exposure metric required by this limit.', 'ماده، کسر نمونه‌برداری، واحد، روش و انطباق نتیجه با بازه و شاخص موردنیاز این حد را بررسی کرده‌ام.'],
    include: ['Include this measurement in the combined exposure check', 'این اندازه‌گیری در بررسی مواجههٔ توأم لحاظ شود'],
    add: ['Add another measurement', 'افزودن اندازه‌گیری دیگر'],
    remove: ['Remove measurement', 'حذف اندازه‌گیری'],
    select: ['Select…', 'انتخاب کنید…'],
    mixture: ['Combined exposure · OSHA 1910.1000(d)(2)', 'مواجههٔ توأم · OSHA 1910.1000(d)(2)'],
    mixtureHelp: ['For selected measurements, use this only for applicable federal OSHA 8-hour TWAs from the same worker and shift. The substances must have documented additive effects on the same organ or system.', 'این محاسبه را برای اندازه‌گیری‌های انتخاب‌شده فقط با حدود میانگین وزنی هشت‌ساعتهٔ معتبر OSHA فدرال، مربوط به همان فرد و همان شیفت، به کار ببرید. اثر جمع‌پذیر مواد بر عضو یا دستگاه یکسان باید مستند باشد.'],
    mixtureEnabled: ['Evaluate combined exposure for the selected measurements', 'بررسی مواجههٔ توأم برای اندازه‌گیری‌های انتخاب‌شده'],
    target: ['Shared target organ or system', 'عضو یا دستگاه هدف مشترک'],
    rationale: ['Reference and rationale for additive effects', 'منبع و دلیل جمع‌پذیری اثرات'],
    mixtureVerified: ['I verified that the OSHA formula applies to all relevant contributors and that the documented evidence supports additivity under these conditions.', 'بررسی کرده‌ام که فرمول OSHA برای تمام عوامل مرتبط کاربرد دارد و شواهد مستند، جمع‌پذیری در این شرایط را تأیید می‌کنند.'],
    controls: ['Controls in order of preference', 'کنترل‌ها به ترتیب اولویت'],
    controlsHelp: ['Record controls in use or actions planned. Include how their effectiveness will be checked.', 'کنترل‌های موجود یا اقدام‌های برنامه‌ریزی‌شده و روش بررسی اثربخشی را ثبت کنید.'],
    layers: {
      elimination: ['Elimination', 'حذف'], substitution: ['Substitution', 'جایگزینی'],
      engineering: ['Engineering controls', 'کنترل‌های مهندسی'], administrative: ['Administrative controls', 'کنترل‌های اجرایی'],
      ppe: ['Personal protective equipment (PPE)', 'تجهیزات حفاظت فردی (PPE)'],
      verification: ['How and when to verify control effectiveness', 'روش و زمان سنجش اثربخشی کنترل']
    },
    compare: ['Compare measurements', 'مقایسهٔ اندازه‌گیری‌ها'],
    results: ['Comparison results', 'نتایج مقایسه'],
    resultsPending: ['Run the comparison for the current worksheet.', 'مقایسه را برای داده‌های فعلی کاربرگ اجرا کنید.'],
    noComparison: ['Comparison unavailable', 'مقایسه امکان‌پذیر نیست'],
    above: ['Above the entered limit', 'بالاتر از حد ثبت‌شده'],
    at: ['At the entered limit', 'برابر با حد ثبت‌شده'],
    below: ['Below the entered limit', 'پایین‌تر از حد ثبت‌شده'],
    minute: ['min', 'دقیقه'],
    combinedAbove: ['Above the combined criterion of 1', 'بالاتر از معیار توأم ۱'],
    combinedAt: ['At the combined criterion of 1', 'برابر با معیار توأم ۱'],
    combinedBelow: ['Below the combined criterion of 1', 'پایین‌تر از معیار توأم ۱'],
    reasons: {
      missingIdentity: ['Enter the substance and any relevant measured fraction.', 'نام ماده و کسر مرتبط نمونه‌برداری را وارد کنید.'],
      route: ['Select inhalation as an applicable route.', 'استنشاق را به‌عنوان مسیر مرتبط انتخاب کنید.'],
      missingLimit: ['Enter the applicable limit, authority, jurisdiction, source entry, edition or verification date, and unit.', 'مقدار حد، مرجع، حوزهٔ اعتبار، مدخل منبع، ویرایش یا تاریخ بررسی، و واحد را وارد کنید.'],
      iranSourceLink: ['Add the HTTPS link to the applicable Iranian Ministry of Health publication.', 'پیوند HTTPS سند معتبر حدود مواجههٔ وزارت بهداشت ایران را وارد کنید.'],
      sourceLink: ['Use an HTTPS link to the source or leave the optional link blank.', 'پیوند HTTPS منبع را وارد کنید یا پیوند اختیاری را خالی بگذارید.'],
      missingSample: ['Enter a quantified measurement, its unit, and the sampling report or method identifier.', 'مقدار کمی، واحد آن و شناسهٔ گزارش یا روش نمونه‌برداری را وارد کنید.'],
      location: ['A personal breathing-zone sample is required for this comparison.', 'این مقایسه به نمونهٔ ناحیهٔ تنفسی فرد نیاز دارد.'],
      typeMismatch: ['The measurement and limit must use the same exposure metric. Confirm TWA, STEL, or the appropriate type of ceiling.', 'شاخص اندازه‌گیری و حد باید یکسان باشند. TWA، STEL یا نوع مناسب حد سقفی را تطبیق دهید.'],
      unitMismatch: ['Use the same concentration unit for the measurement and the limit.', 'برای اندازه‌گیری و حد مواجهه از واحد غلظت یکسان استفاده کنید.'],
      periodMismatch: ['Enter matching, documented averaging intervals for the measurement and limit.', 'بازه‌های مستند و یکسان میانگین‌گیری را برای اندازه‌گیری و حد مواجهه وارد کنید.'],
      verifySample: ['Confirm that the sample, method and averaging interval are applicable.', 'کاربردپذیری نمونه، روش و بازهٔ میانگین‌گیری را تأیید کنید.'],
      invalidRatio: ['Check the concentration and limit values.', 'مقادیر غلظت و حد را بررسی کنید.'],
      mixtureCount: ['Select at least two distinct measured substances.', 'دست‌کم دو مادهٔ اندازه‌گیری‌شدهٔ متفاوت را انتخاب کنید.'],
      mixtureBasis: ['Use valid 480-minute TWA comparisons against OSHA 1910.1000 PELs for every selected substance.', 'برای تمام مواد انتخاب‌شده، مقایسهٔ معتبر میانگین وزنی ۴۸۰ دقیقه‌ای با حدود OSHA 1910.1000 لازم است.'],
      mixtureWindow: ['Record the same source edition or verification date and the same worker/shift identifier on every selected row.', 'برای همهٔ ردیف‌های انتخاب‌شده، ویرایش منبع یا تاریخ بررسی و شناسهٔ فرد یا شیفت باید یکسان باشند.'],
      mixtureEvidence: ['Record a shared target organ, a reference supporting additivity, and verified applicability.', 'عضو هدف مشترک، مرجع جمع‌پذیری و تأیید کاربردپذیری را ثبت کنید.']
    },
    save: ['Save worksheet draft', 'ذخیرهٔ پیش‌نویس کاربرگ'],
    restore: ['Restore saved draft', 'بازیابی پیش‌نویس ذخیره‌شده'],
    forget: ['Delete saved draft', 'حذف پیش‌نویس ذخیره‌شده'],
    saved: ['Draft saved in this browser.', 'پیش‌نویس در همین مرورگر ذخیره شد.'],
    restored: ['Draft restored. Run a fresh comparison.', 'پیش‌نویس بازیابی شد. مقایسه را دوباره اجرا کنید.'],
    forgotten: ['Saved draft deleted. The open worksheet is still available.', 'پیش‌نویس ذخیره‌شده حذف شد. کاربرگ باز همچنان در دسترس است.'],
    saveFailed: ['This browser could not store the draft.', 'ذخیرهٔ پیش‌نویس در این مرورگر ممکن نبود.'],
    restoreFailed: ['No usable worksheet draft was found.', 'پیش‌نویس قابل استفاده‌ای برای کاربرگ پیدا نشد.'],
    privacy: ['A saved draft stays in this browser. Use anonymized worker/shift identifiers.', 'پیش‌نویس ذخیره‌شده در همین مرورگر می‌ماند. برای فرد و شیفت از شناسهٔ غیرشخصی استفاده کنید.'],
    method: ['OSHA sampling and mixture method', 'روش نمونه‌برداری و مواجههٔ توأم OSHA'],
    hierarchy: ['NIOSH hierarchy of controls', 'سلسله‌مراتب کنترل NIOSH'],
    recorded: ['Comparison timestamp', 'زمان مقایسه']
  };

  const storageKey = 'chemical-project-exposure-v1';
  const unitLabels = {ppm: 'ppm', 'mg/m3': 'mg/m³', 'ug/m3': 'µg/m³', 'f/cm3': 'fibers/cm³'};
  const fields = [
    'chemical', 'cas', 'scheme', 'jurisdiction', 'reference', 'edition', 'url', 'limit', 'limitUnit',
    'limitKind', 'limitMinutes', 'measured', 'sampleUnit', 'sampleKind', 'sampleMinutes',
    'sampleType', 'sampleReference', 'sampleWindow'
  ];

  function emptyRow() {
    return Object.fromEntries([...fields.map(key => [key, '']), ['verified', false], ['include', false]]);
  }

  function emptyDraft() {
    return {
      task: '', duration: '', frequency: '', form: '', routes: [],
      rows: [emptyRow()], controls: {},
      mixture: {enabled: false, target: '', rationale: '', verified: false}
    };
  }

  function text(value) {
    return typeof value === 'string' ? value.trim() : '';
  }

  function normalized(value) {
    return text(value).normalize('NFKC').replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15))
      .replace(/٫/g, '.').replace(/[ىي]/g, 'ی').replace(/ك/g, 'ک').replace(/[\s\u200c\u200d]+/g, ' ').toLowerCase();
  }

  function decimal(value) {
    const input = normalized(value);
    if (!/^(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/.test(input)) return NaN;
    const valueNumber = Number(input);
    return Number.isFinite(valueNumber) && (valueNumber !== 0 || !/[1-9]/.test(input.split('e')[0])) ? valueNumber : NaN;
  }

  function safeLink(value) {
    const raw = text(value);
    if (!raw) return '';
    try {
      const url = new URL(raw);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
    } catch {
      return '';
    }
  }

  function interval(value) {
    const minutes = decimal(value);
    return minutes > 0 && minutes <= 1440 ? minutes : NaN;
  }

  function band(ratio) {
    if (Math.abs(ratio - 1) <= Number.EPSILON * 8) return 'at';
    return ratio > 1 ? 'above' : 'below';
  }

  function assessRecord(row, routes) {
    if (!text(row.chemical)) return {reason: 'missingIdentity'};
    if (!routes.includes('inhalation')) return {reason: 'route'};
    const limit = decimal(row.limit);
    if (!Object.hasOwn(copy.schemes, row.scheme) || !text(row.reference) || !text(row.edition)
      || (row.scheme === 'other' && !text(row.jurisdiction)) || !(limit > 0) || !Object.hasOwn(unitLabels, row.limitUnit)) {
      return {reason: 'missingLimit'};
    }
    if (row.scheme === 'iran' && !safeLink(row.url)) return {reason: 'iranSourceLink'};
    if (text(row.url) && !safeLink(row.url)) return {reason: 'sourceLink'};
    const measured = decimal(row.measured);
    if (!Number.isFinite(measured) || !text(row.sampleReference) || !Object.hasOwn(unitLabels, row.sampleUnit)) {
      return {reason: 'missingSample'};
    }
    if (row.sampleType !== 'personal') return {reason: 'location'};
    if (!Object.hasOwn(copy.kinds, row.limitKind) || row.limitKind !== row.sampleKind) return {reason: 'typeMismatch'};
    if (row.limitUnit !== row.sampleUnit) return {reason: 'unitMismatch'};
    const minutes = row.limitKind === 'ceiling' ? null : interval(row.limitMinutes);
    if (row.limitKind !== 'ceiling' && minutes !== interval(row.sampleMinutes)) return {reason: 'periodMismatch'};
    if (row.verified !== true) return {reason: 'verifySample'};
    const ratio = measured / limit;
    if (!Number.isFinite(ratio)) return {reason: 'invalidRatio'};
    return {ratio, band: band(ratio), measured, limit, minutes};
  }

  function assessCoexposure(draft, comparisons) {
    if (!draft.mixture.enabled) return null;
    const rows = draft.rows.map((row, i) => ({row, comparison: comparisons[i]}))
      .filter(({row}) => row.include);
    const names = new Set(rows.map(({row}) => normalized(row.chemical)));
    const registries = rows.map(({row}) => normalized(row.cas).replace(/[\s\-‐‑‒–—−]/g, '')).filter(Boolean);
    if (rows.length < 2 || names.size < rows.length || new Set(registries).size < registries.length) {
      return {reason: 'mixtureCount'};
    }
    if (rows.some(({row, comparison}) => row.scheme !== 'osha' || row.limitKind !== 'twa'
      || comparison?.reason || comparison?.minutes !== 480)) {
      return {reason: 'mixtureBasis'};
    }
    const editions = new Set(rows.map(({row}) => normalized(row.edition)));
    const windows = new Set(rows.map(({row}) => normalized(row.sampleWindow)));
    if (editions.size !== 1 || windows.size !== 1 || windows.has('')) return {reason: 'mixtureWindow'};
    if (!text(draft.mixture.target) || !text(draft.mixture.rationale) || draft.mixture.verified !== true) {
      return {reason: 'mixtureEvidence'};
    }
    const ratio = rows.reduce((sum, {comparison}) => sum + comparison.ratio, 0);
    if (!Number.isFinite(ratio)) return {reason: 'invalidRatio'};
    return {ratio, band: band(ratio), count: rows.length};
  }

  function sanitizeDraft(input) {
    if (!input || typeof input !== 'object' || !Array.isArray(input.rows)) return null;
    const draft = emptyDraft();
    for (const key of ['task', 'duration', 'frequency', 'form']) draft[key] = text(input[key]).slice(0, 250);
    draft.routes = Object.keys(copy.routeNames).filter(key => Array.isArray(input.routes) && input.routes.includes(key));
    draft.rows = input.rows.filter(row => row && typeof row === 'object').map(row => ({
      ...Object.fromEntries(fields.map(key => [key, text(row[key]).slice(0, 500)])),
      verified: row.verified === true, include: row.include === true
    }));
    if (!draft.rows.length) draft.rows.push(emptyRow());
    for (const key of Object.keys(copy.layers)) draft.controls[key] = text(input.controls?.[key]).slice(0, 1000);
    draft.mixture = {
      enabled: input.mixture?.enabled === true,
      target: text(input.mixture?.target).slice(0, 250),
      rationale: text(input.mixture?.rationale).slice(0, 1000),
      verified: input.mixture?.verified === true
    };
    return draft;
  }

  if (typeof module !== 'undefined') module.exports = {assessRecord, assessCoexposure, emptyDraft, emptyRow, decimal, sanitizeDraft};
  if (typeof document === 'undefined') return;

  const mount = document.getElementById('work-exposure');
  if (!mount) return;
  let draft = emptyDraft();
  let activeResult = null;
  let feedback = '';
  let resultArea;
  let restoreButton;
  let forgetButton;
  let feedbackArea;
  const openRows = new Set([draft.rows[0]]);
  let mixtureOpen = false;
  const locale = () => document.documentElement.lang === 'en' ? 'en' : 'fa';
  const translate = (pair, language = locale()) => pair[Number(language !== 'en')];
  const say = (key, language = locale()) => translate(copy[key], language);

  function make(tag, label = '', className = '') {
    const element = document.createElement(tag);
    if (label) element.textContent = label;
    if (className) element.className = className;
    return element;
  }

  function link(label, url) {
    const anchor = make('a', label);
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    return anchor;
  }

  function control(label, className, action) {
    const button = make('button', label, className);
    button.type = 'button';
    button.addEventListener('click', action);
    return button;
  }

  function changed() {
    if (activeResult) {
      activeResult = null;
      renderResults();
    }
    notifyChanged();
  }

  function notifyChanged() {
    document.dispatchEvent(new CustomEvent('exposure-review-change'));
  }

  function field(fieldsObject, key, labelKey = key, options = {}) {
    const wrapper = make('label', '', 'oh-field');
    wrapper.append(make('span', say(labelKey)));
    let input;
    if (options.choices) {
      input = make('select');
      input.append(new Option(say('select'), ''));
      for (const [value, label] of Object.entries(options.choices)) {
        input.append(new Option(Array.isArray(label) ? translate(label) : label, value));
      }
    } else {
      input = make(options.long ? 'textarea' : 'input');
      input.maxLength = options.long ? 1000 : key === 'url' ? 500 : 250;
      input.dir = options.numeric || key === 'url' ? 'ltr' : 'auto';
      if (options.numeric) input.inputMode = 'decimal';
      if (key === 'url') { input.type = 'url'; input.placeholder = 'https://'; }
      if (options.long) input.rows = 2;
    }
    input.value = fieldsObject[key] || '';
    input.addEventListener(options.choices ? 'change' : 'input', () => {
      fieldsObject[key] = input.value;
      if (options.after) options.after(input.value);
      changed();
    });
    wrapper.append(input);
    return wrapper;
  }

  function checkbox(label, checked, change) {
    const wrapper = make('label', '', 'oh-check');
    const input = make('input');
    input.type = 'checkbox';
    input.checked = checked;
    input.addEventListener('change', () => { change(input.checked); changed(); });
    wrapper.append(input, make('span', label));
    return wrapper;
  }

  function rowCheckbox(row, key, label) {
    return checkbox(say(label), row[key], value => { row[key] = value; });
  }

  function group(title) {
    const section = make('fieldset', '', 'oh-group');
    section.append(make('legend', title));
    return section;
  }

  function routeGroup() {
    const section = group(say('routes'));
    const checks = make('div', '', 'oh-routes');
    for (const [route, label] of Object.entries(copy.routeNames)) {
      checks.append(checkbox(translate(label), draft.routes.includes(route), checked => {
        if (checked) draft.routes.push(route);
        else draft.routes = draft.routes.filter(value => value !== route);
        reviewContextAgain();
      }));
    }
    section.append(checks);
    return section;
  }

  function rerenderConfirmations() {
    const confirmations = mount.querySelectorAll('.oh-confirm input');
    draft.rows.forEach((row, i) => { if (confirmations[i]) confirmations[i].checked = row.verified; });
    const combined = mount.querySelector('.oh-combined-confirm input');
    if (combined) combined.checked = draft.mixture.verified;
  }

  function contextGroup() {
    const section = group(say('context'));
    const grid = make('div', '', 'oh-grid');
    grid.append(field(draft, 'task', 'task', {after: reviewContextAgain}),
      field(draft, 'duration', 'duration', {numeric: true, after: reviewContextAgain}),
      field(draft, 'frequency', 'frequency', {after: reviewContextAgain}),
      field(draft, 'form', 'form', {choices: copy.forms, after: reviewContextAgain}));
    section.append(grid, routeGroup());
    return section;
  }

  function reviewContextAgain() {
    for (const row of draft.rows) row.verified = false;
    draft.mixture.verified = false;
    rerenderConfirmations();
  }

  function rowEditor(row) {
    const card = make('details', '', 'oh-card');
    card.open = openRows.has(row);
    card.addEventListener('toggle', () => {
      if (!card.isConnected) return;
      if (card.open) openRows.add(row);
      else openRows.delete(row);
    });
    const heading = make('summary', text(row.chemical) || say('measurementTitle'));
    card.append(heading);
    const identifying = make('div', '', 'oh-grid');
    const limitGroup = group(say('limitHeading'));
    const sampleGroup = group(say('measurementHeading'));
    const limitGrid = make('div', '', 'oh-grid');
    const sampleGrid = make('div', '', 'oh-grid');
    const groups = make('div', '', 'oh-side-by-side');

    const invalidate = () => {
      row.verified = false;
      draft.mixture.verified = false;
      rerenderConfirmations();
    };
    const trackedField = (key, label = key, options = {}) =>
      field(row, key, label, {...options, after: value => { invalidate(); options.after?.(value); }});
    const subjectField = trackedField('chemical', 'substance', {after: value => { heading.textContent = text(value) || say('measurementTitle'); }});
    subjectField.classList.add('oh-substance');
    identifying.append(subjectField, trackedField('cas', 'registry'));

    const jurisdictionField = trackedField('jurisdiction');
    const sourceField = trackedField('url', row.scheme === 'iran' ? 'iranUrl' : 'url');
    const limitMinutes = trackedField('limitMinutes', 'limitMinutes', {numeric: true});
    const sampleMinutes = trackedField('sampleMinutes', 'sampleMinutes', {numeric: true});
    jurisdictionField.hidden = row.scheme !== 'other';
    limitMinutes.hidden = row.limitKind === 'ceiling';
    sampleMinutes.hidden = row.sampleKind === 'ceiling';
    limitGrid.append(
      trackedField('scheme', 'scheme', {choices: copy.schemes, after: value => {
        jurisdictionField.hidden = value !== 'other';
        sourceField.firstElementChild.textContent = say(value === 'iran' ? 'iranUrl' : 'url');
      }}),
      jurisdictionField, trackedField('reference'), trackedField('edition'), sourceField,
      trackedField('limit', 'limit', {numeric: true}), trackedField('limitUnit', 'unit', {choices: unitLabels}),
      trackedField('limitKind', 'limitKind', {choices: copy.kinds, after: value => { limitMinutes.hidden = value === 'ceiling'; }}), limitMinutes
    );
    sampleGrid.append(
      trackedField('measured', 'measured', {numeric: true}), trackedField('sampleUnit', 'unit', {choices: unitLabels}),
      trackedField('sampleType', 'sampleType', {choices: copy.sampleTypes}),
      trackedField('sampleKind', 'sampleKind', {choices: copy.kinds, after: value => { sampleMinutes.hidden = value === 'ceiling'; }}),
      sampleMinutes, trackedField('sampleReference'), trackedField('sampleWindow')
    );
    limitGroup.append(limitGrid);
    sampleGroup.append(sampleGrid);
    groups.append(limitGroup, sampleGroup);
    const confirmation = rowCheckbox(row, 'verified', 'verified');
    confirmation.classList.add('oh-confirm');
    const include = checkbox(say('include'), row.include, value => {
      row.include = value;
      draft.mixture.verified = false;
      rerenderConfirmations();
    });
    const remove = control(say('remove'), 'button quiet', () => {
      draft.rows = draft.rows.filter(item => item !== row);
      if (!draft.rows.length) draft.rows.push(emptyRow());
      openRows.delete(row);
      if (draft.rows.length === 1) openRows.add(draft.rows[0]);
      draft.mixture.verified = false;
      activeResult = null;
      render();
      notifyChanged();
      mount.querySelector('.oh-add').focus();
    });
    card.append(identifying, groups, confirmation, include, remove);
    return card;
  }

  function mixtureGroup() {
    const panel = make('details', '', 'oh-card');
    panel.open = mixtureOpen;
    panel.addEventListener('toggle', () => { if (panel.isConnected) mixtureOpen = panel.open; });
    const selected = make('div');
    selected.hidden = !draft.mixture.enabled;
    const heading = make('summary', say('mixture'));
    const enabled = checkbox(say('mixtureEnabled'), draft.mixture.enabled, value => {
      draft.mixture.enabled = value;
      draft.mixture.verified = false;
      selected.hidden = !value;
      rerenderConfirmations();
    });
    const invalidate = () => { draft.mixture.verified = false; rerenderConfirmations(); };
    const confirmation = rowCheckbox(draft.mixture, 'verified', 'mixtureVerified');
    confirmation.classList.add('oh-combined-confirm');
    selected.append(field(draft.mixture, 'target', 'target', {after: invalidate}),
      field(draft.mixture, 'rationale', 'rationale', {long: true, after: invalidate}), confirmation);
    panel.append(heading, make('p', say('mixtureHelp'), 'muted'), enabled, selected);
    return panel;
  }

  function controlsGroup() {
    const section = group(say('controls'));
    section.append(make('p', say('controlsHelp'), 'muted'));
    const grid = make('div', '', 'oh-grid');
    for (const [key, labels] of Object.entries(copy.layers)) {
      const item = make('label', translate(labels), 'oh-field');
      const area = make('textarea');
      area.rows = 2;
      area.dir = 'auto';
      area.maxLength = 1000;
      area.value = draft.controls[key] || '';
      area.addEventListener('input', () => {
        draft.controls[key] = area.value;
        notifyChanged();
      });
      item.append(area);
      grid.append(item);
    }
    section.append(grid);
    return section;
  }

  function snapshot() {
    const hasData = [draft.task, draft.duration, draft.frequency, draft.form, ...draft.routes, ...Object.values(draft.controls)]
      .some(value => text(value)) || draft.rows.some(row => fields.some(key => text(row[key]))) || draft.mixture.enabled;
    if (!hasData) return null;
    return {
      worksheet: JSON.parse(JSON.stringify(draft)),
      evaluated: activeResult ? JSON.parse(JSON.stringify(activeResult)) : null
    };
  }

  function jurisdictionFor(row, language) {
    return copy.jurisdictions[row.scheme] ? translate(copy.jurisdictions[row.scheme], language) : text(row.jurisdiction);
  }

  function number(value, language = locale()) {
    const notation = value !== 0 && (value < 0.0001 || value >= 1e6) ? 'scientific' : 'standard';
    return new Intl.NumberFormat(language, {maximumSignificantDigits: 5, notation}).format(value);
  }

  function metricFor(row, comparison, language) {
    const kind = translate(copy.kinds[row.limitKind], language);
    return comparison.minutes === null ? kind : `${kind} · ${number(comparison.minutes, language)} ${say('minute', language)}`;
  }

  function comparisonText(row, result, language) {
    if (result.reason) return `${say('noComparison', language)} · ${translate(copy.reasons[result.reason], language)}`;
    const unit = unitLabels[row.limitUnit];
    return `${say(result.band, language)} · ${metricFor(row, result, language)} · ${number(result.measured, language)} ${unit} / ${number(result.limit, language)} ${unit} = ${number(result.ratio, language)}`;
  }

  function combinedText(result, language) {
    if (result.reason) return `${say('noComparison', language)} · ${translate(copy.reasons[result.reason], language)}`;
    const label = {above: 'combinedAbove', at: 'combinedAt', below: 'combinedBelow'}[result.band];
    return `${say(label, language)} · Eₘ = ${number(result.ratio, language)}`;
  }

  function reportLines(language = locale()) {
    if (!snapshot()) return [];
    const lines = [say('title', language), say('scope', language)];
    const context = ['task', 'duration', 'frequency'].filter(key => text(draft[key]));
    for (const key of context) lines.push(`${say(key, language)} · ${text(draft[key])}`);
    if (Object.hasOwn(copy.forms, draft.form)) lines.push(`${say('form', language)} · ${translate(copy.forms[draft.form], language)}`);
    if (draft.routes.length) lines.push(`${say('routes', language)} · ${draft.routes.map(route => translate(copy.routeNames[route], language)).join(' · ')}`);
    if (activeResult) lines.push(`${say('recorded', language)} · ${activeResult.at}`);
    draft.rows.forEach((row, index) => {
      if (!fields.some(key => text(row[key]))) return;
      lines.push('', `${text(row.chemical) || say('measurementTitle', language)}${text(row.cas) ? ' · CAS ' + text(row.cas) : ''}`);
      const result = activeResult?.comparisons[index];
      lines.push(result ? comparisonText(row, result, language) : say('resultsPending', language));
      const source = [copy.schemes[row.scheme] && translate(copy.schemes[row.scheme], language),
        jurisdictionFor(row, language), text(row.reference), text(row.edition), safeLink(row.url)].filter(Boolean);
      if (source.length) lines.push(`${say('reference', language)} · ${source.join(' · ')}`);
      const sample = [text(row.sampleReference), text(row.sampleWindow)].filter(Boolean);
      if (sample.length) lines.push(`${say('sampleReference', language)} · ${sample.join(' · ')}`);
    });
    if (draft.mixture.enabled) {
      lines.push('', say('mixture', language),
        activeResult?.combined ? combinedText(activeResult.combined, language) : say('resultsPending', language));
      if (text(draft.mixture.target)) lines.push(`${say('target', language)} · ${text(draft.mixture.target)}`);
      if (text(draft.mixture.rationale)) lines.push(`${say('rationale', language)} · ${text(draft.mixture.rationale)}`);
    }
    for (const [key, labels] of Object.entries(copy.layers)) {
      if (text(draft.controls[key])) lines.push(`${translate(labels, language)} · ${text(draft.controls[key])}`);
    }
    return lines;
  }

  function renderResults() {
    resultArea.replaceChildren(make('h3', say('results')));
    if (!activeResult) {
      resultArea.append(make('p', say('resultsPending'), 'muted'));
      return;
    }
    draft.rows.forEach((row, i) => {
      const result = activeResult.comparisons[i];
      const card = make('div', '', `oh-result ${result.band === 'above' ? 'oh-over' : ''}`);
      card.append(make('strong', text(row.chemical) || say('measurementTitle')),
        make('p', comparisonText(row, result, locale())));
      if (!result.reason) {
        const source = [translate(copy.schemes[row.scheme]), jurisdictionFor(row, locale()), row.reference, row.edition].join(' · ');
        card.append(make('p', source, 'muted'));
        const url = safeLink(row.url) || sources[row.scheme];
        if (url) card.append(link(say('reference'), url));
      }
      resultArea.append(card);
    });
    if (activeResult.combined) {
      const result = activeResult.combined;
      const card = make('div', '', `oh-result ${result.band === 'above' ? 'oh-over' : ''}`);
      card.append(make('strong', say('mixture')), make('p', combinedText(result, locale())), link(say('method'), sources.mixtures));
      resultArea.append(card);
    }
    resultArea.append(make('p', say('scope'), 'muted'));
  }

  function updateFeedback() {
    feedbackArea.textContent = feedback ? say(feedback) : '';
    let exists = false;
    try { exists = Boolean(localStorage.getItem(storageKey)); } catch {}
    restoreButton.disabled = !exists;
    forgetButton.hidden = !exists;
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(draft));
      feedback = 'saved';
    } catch { feedback = 'saveFailed'; }
    updateFeedback();
  }

  function restore() {
    let saved = null;
    try { saved = sanitizeDraft(JSON.parse(localStorage.getItem(storageKey))); } catch {}
    if (!saved) {
      feedback = 'restoreFailed';
      updateFeedback();
      return;
    }
    draft = saved;
    for (const row of draft.rows) row.verified = false;
    draft.mixture.verified = false;
    activeResult = null;
    openRows.clear();
    openRows.add(draft.rows[0]);
    mixtureOpen = draft.mixture.enabled;
    feedback = 'restored';
    render();
    notifyChanged();
    restoreButton.focus();
  }

  function forget() {
    try {
      localStorage.removeItem(storageKey);
      feedback = 'forgotten';
    } catch { feedback = 'saveFailed'; }
    updateFeedback();
    mount.querySelector('.oh-save').focus();
  }

  function render() {
    const title = make('h2', say('title'));
    title.id = 'work-exposure-title';
    const intro = make('p', say('intro'), 'muted');
    const sourcesRow = make('div', '', 'oh-links');
    sourcesRow.append(link(say('method'), sources.mixtures), link(say('hierarchy'), sources.controls));
    const form = make('form');
    form.noValidate = true;
    const add = control(say('add'), 'button quiet oh-add', () => {
      const row = emptyRow();
      draft.rows.push(row);
      openRows.add(row);
      activeResult = null;
      draft.mixture.verified = false;
      render();
      notifyChanged();
      mount.querySelector('.oh-measurements .oh-card:last-child .oh-substance input').focus();
    });
    const measurements = make('div', '', 'oh-measurements');
    measurements.append(...draft.rows.map(rowEditor));
    const submit = make('button', say('compare'), 'button primary');
    submit.type = 'submit';
    form.append(contextGroup(), make('p', say('measurementIntro'), 'note'), measurements, add, mixtureGroup(),
      controlsGroup(), submit);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const comparisons = draft.rows.map(row => assessRecord(row, draft.routes));
      activeResult = {at: new Date().toISOString(), comparisons, combined: assessCoexposure(draft, comparisons)};
      renderResults();
      notifyChanged();
      resultArea.focus();
    });
    resultArea = make('div', '', 'oh-results');
    resultArea.setAttribute('aria-live', 'polite');
    resultArea.tabIndex = -1;
    const actions = make('div', '', 'oh-actions');
    restoreButton = control(say('restore'), 'button quiet', restore);
    forgetButton = control(say('forget'), 'button quiet', forget);
    actions.append(control(say('save'), 'button quiet oh-save', save), restoreButton, forgetButton);
    feedbackArea = make('p', '', 'muted');
    feedbackArea.setAttribute('role', 'status');
    mount.replaceChildren(title, intro, sourcesRow, form, resultArea, actions, make('p', say('privacy'), 'muted'), feedbackArea);
    renderResults();
    updateFeedback();
  }

  window.OccupationalExposure = {getSnapshot: snapshot, reportLines};
  new MutationObserver(render).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  render();
})();
