'use strict';

Object.assign(ui, {
  manualCas: ['CAS from the supplier SDS (optional)', 'شمارهٔ CAS درج‌شده در SDS تأمین‌کننده (اختیاری)'],
  checkLimits: ['Review the supplier SDS and record whether a specific concentration limit applies to each ingredient before screening.', 'پیش از محاسبه، SDS تأمین‌کننده را بررسی کنید و وضعیت حد غلظت اختصاصی هر ماده را ثبت کنید.'],
  blockedSpecific: ['Generic calculation blocked. Apply the specific limits in the cited source or supplier SDS, and review the exact mixture.', 'محاسبهٔ عمومی متوقف شد. حدود اختصاصی منبع یا SDS تأمین‌کننده را برای ترکیب دقیق بررسی کنید.'],
  ruleLabel: ['Specific concentration limit (SCL)', 'حد غلظت اختصاصی (SCL)'],
  ruleGeneric: ['SDS reviewed: generic limits apply', 'SDS بررسی شد؛ حدود عمومی کاربرد دارد'],
  ruleSpecific: ['Specific limit applies', 'حد اختصاصی کاربرد دارد'],
  ruleKnown: ['Documented specific limit', 'حد اختصاصی مستند'],
  sodiumLimit: ['The CLP entry assigns Skin Corr. 1B (H314) at 2% to below 5%.', 'در مدخل CLP، غلظت ۲٪ تا کمتر از ۵٪ در ردهٔ خوردگی پوست 1B با کد H314 قرار دارد.'],
  clpSource: ['EU CLP · Annex VI entry', 'مدخل پیوست VI مقررات EU CLP'],
  genericSource: ['EU CLP · Annex I, tables 3.2.3 and 3.3.3', 'پیوست I مقررات EU CLP، جدول‌های ۳٫۲٫۳ و ۳٫۳٫۳'],
  methodLimits: ['This screen includes all entered contributors, including those below 1%. It reports skin corrosion at Category 1 level.', 'همهٔ اجزای واردشده، از جمله مقادیر کمتر از ۱٪، در محاسبه منظور می‌شوند. خوردگی پوست در سطح ردهٔ ۱ گزارش می‌شود.'],
  notAssessedTitle: ['Outside this screening', 'موارد ارزیابی‌نشده'],
  notAssessed: ['Mixture flammability, reactivity and reaction products, inhalation and other systemic toxicity, and environmental hazards were not evaluated. This report covers only the listed skin and eye endpoints. Review workplace exposure separately.', 'اشتعال‌پذیری، واکنش‌پذیری و محصولات واکنش، سمیت تنفسی و دیگر اثرات سیستمیک و خطرات زیست‌محیطی مخلوط ارزیابی نشده‌اند. این گزارش فقط اثرات پوستی و چشمی ذکرشده را پوشش می‌دهد. مواجههٔ شغلی را جداگانه ارزیابی کنید.'],
  invalidAmount: ['Enter a number between 0 and 100, up to 3 decimal places.', 'عددی بزرگ‌تر از صفر و کوچک‌تر از ۱۰۰ با حداکثر ۳ رقم اعشار وارد کنید.'],
  missingAmount: ['Enter a weight percentage.', 'درصد وزنی را وارد کنید.'],
  pendingTotal: ['Complete or correct the percentages to see the total.', 'برای نمایش مجموع، درصدهای ناقص یا نامعتبر را اصلاح کنید.'],
  saveRecord: ['Save in browser', 'ذخیره در مرورگر'],
  restoreRecord: ['Restore saved report', 'بازیابی گزارش ذخیره‌شده'],
  exportRecord: ['Download report', 'دریافت گزارش'],
  forgetRecord: ['Delete saved copy', 'حذف نسخهٔ ذخیره‌شده'],
  recordForgotten: ['The saved report was removed from this browser.', 'نسخهٔ ذخیره‌شدهٔ گزارش از این مرورگر حذف شد.'],
  recordPrivacy: ['This browser can keep one saved report. Restore it after reopening the site, or download a dated copy for your safety records.', 'این مرورگر می‌تواند یک گزارش ذخیره کند. بعد از ورود دوباره آن را بازیابی کنید، یا نسخهٔ تاریخ‌دار را برای پروندهٔ ایمنی دریافت کنید.'],
  recordSaved: ['Report saved in this browser.', 'گزارش در این مرورگر ذخیره شد.'],
  recordRestored: ['Saved report restored. Confirm again before recalculating.', 'گزارش ذخیره‌شده بازیابی شد. پیش از محاسبهٔ دوباره، تأیید را از نو ثبت کنید.'],
  recordUnavailable: ['Browser storage is unavailable. Download the report to keep a copy.', 'ذخیره‌سازی مرورگر در دسترس نیست. برای نگهداری نسخه‌ای از گزارش، آن را دریافت کنید.'],
  recordMissing: ['No saved report was found in this browser.', 'گزارش ذخیره‌شده‌ای در این مرورگر پیدا نشد.'],
  recordTime: ['Reviewed on', 'تاریخ بررسی'],
  recordIngredient: ['Ingredient', 'ماده'],
  recordProduct: ['Product', 'محصول'],
  recordSupplier: ['Supplier', 'تأمین‌کننده'],
  recordGrade: ['Grade or product ID', 'گرید یا شناسهٔ محصول'],
  recordRevision: ['SDS revision', 'تاریخ بازنگری SDS'],
  recordSourceMissing: ['No product SDS link recorded.', 'پیوند SDS محصول ثبت نشده است.'],
  pairFlags: ['{count} pair(s) with documented hazard. Review the compatibility findings.', '{count} جفت با خطر مستند. نتیجهٔ بررسی جفت‌ها را بخوانید.'],
  pairPending: ['{count} pair(s) with insufficient evidence. Review the compatibility findings.', 'برای {count} جفت شواهد کافی وجود ندارد. نتیجهٔ بررسی جفت‌ها را بخوانید.']
});

const recordKey = 'chemical-project-safety-record-v1';
const supplierKey = 'chemical-project-sds-products-v1';

function readSavedRecord() {
  const value = JSON.parse(localStorage.getItem(recordKey) || 'null');
  return value?.version === 1 && Array.isArray(value.rows) && Array.isArray(value.products) &&
    Number.isFinite(Date.parse(value.review?.reviewedAt)) ? value : null;
}

function storeRecord(record) {
  localStorage.setItem(recordKey, JSON.stringify(record));
}

function readSavedProducts() {
  const products = JSON.parse(localStorage.getItem(supplierKey) || '[]');
  return Array.isArray(products) ? products : [];
}

function downloadReport(text, date) {
  const url = URL.createObjectURL(new Blob(['\ufeff', text], {type: 'text/plain;charset=utf-8'}));
  const download = document.createElement('a');
  download.href = url;
  download.download = `chemical-project-${date.slice(0, 10)}.txt`;
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
