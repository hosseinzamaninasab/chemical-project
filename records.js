'use strict';

Object.assign(ui, {
  navExposure: ['Exposure', 'مواجههٔ شغلی'],
  phaseLabel: ['Mixture form', 'شکل فیزیکی مخلوط'],
  phaseAqueous: ['Aqueous formulation', 'ترکیب آبی'],
  phaseMass: ['Non-aqueous liquid or solid', 'مایع غیرآبی یا جامد'],
  phaseGas: ['Gas or gas-containing formulation', 'گاز یا فرمول گازدار'],
  phLabel: ['Measured pH of the mixture', 'pH اندازه‌گیری‌شدهٔ مخلوط'],
  reserveLabel: ['Acid / alkali reserve', 'ظرفیت اسیدی یا قلیایی'],
  reserveReviewed: ['Reviewed: no separate assessment indicated by the reserve', 'بررسی شد؛ ظرفیت اسیدی/قلیایی مستلزم ارزیابی جداگانه نیست'],
  reserveRelevant: ['Separate assessment indicated', 'ارزیابی جداگانه لازم است'],
  methodLabel: ['Applicable classification approach', 'روش کاربردپذیر طبقه‌بندی'],
  methodAdditive: ['Generic additivity, no priority mixture data or bridging', 'جمع‌پذیری عمومی؛ دادهٔ مقدم آزمون مخلوط یا قیاس وجود ندارد'],
  methodOther: ['Non-additive, tested mixture, or bridging data', 'غیرجمع‌پذیر یا دارای دادهٔ آزمون مخلوط یا قیاس'],
  phaseRequired: ['Identify the mixture form before applying the weight-based rules.', 'پیش از اعمال قواعد وزنی، شکل فیزیکی مخلوط را مشخص کنید.'],
  gasOutsideScope: ['This calculator does not apply the weight-based rules to gaseous mixtures. Use the appropriate volume-based method.', 'قواعد وزنی این ابزار برای مخلوط گازی اعمال نمی‌شوند. روش حجمی معتبر را بررسی کنید.'],
  phRequired: ['Enter measured pH for the aqueous mixture.', 'pH اندازه‌گیری‌شدهٔ مخلوط آبی را وارد کنید.'],
  extremePhReview: ['Generic calculation blocked. Extreme pH or acid/alkali reserve requires separate assessment of the exact mixture.', 'محاسبهٔ عمومی متوقف شد. pH شدید یا ظرفیت اسیدی/قلیایی به ارزیابی جداگانهٔ مخلوط دقیق نیاز دارد.'],
  reserveRequired: ['Review the acid/alkali reserve before screening the aqueous mixture.', 'پیش از غربالگری مخلوط آبی، ظرفیت اسیدی یا قلیایی را بررسی کنید.'],
  methodRequired: ['Verify which classification approach applies to the actual mixture.', 'روش طبقه‌بندی کاربردپذیر برای مخلوط واقعی را مشخص کنید.'],
  otherMethod: ['Generic calculation blocked. Use the applicable mixture evidence or non-additive method.', 'محاسبهٔ عمومی متوقف شد. شواهد خود مخلوط یا روش غیرجمع‌پذیرِ کاربردپذیر را بررسی کنید.'],
  potassiumLimit: ['The potassium hydroxide entry assigns Skin Corr. 1B (H314) from 2% to below 5%.', 'در مدخل پتاسیم هیدروکسید، غلظت ۲٪ تا کمتر از ۵٪ در ردهٔ خوردگی پوست 1B با کد H314 قرار دارد.'],
  sdsEvidenceRequired: ['Save the exact product name, supplier, grade or product ID, revision date and SDS link for each ingredient before applying generic limits.', 'پیش از اعمال حدود عمومی، نام دقیق محصول، تأمین‌کننده، گرید یا شناسه، تاریخ بازنگری و پیوند SDS هر جزء را ثبت کنید.'],
  sdsProductReview: ['Open product SDS record', 'باز کردن پروندهٔ SDS محصول'],
  sdsProductLinked: ['Product SDS attached', 'SDS محصول ثبت شد'],
  sdsProductIncomplete: ['Product SDS details incomplete', 'مشخصات SDS محصول ناقص است'],
  sdsLookupOnly: ['This is a substance reference. Use the SDS action next to an ingredient to attach the exact product and revision.', 'این صفحه مرجع ماده است. برای ثبت محصول و ویرایش دقیق، از دکمهٔ SDS کنار جزء مربوط در ترکیب استفاده کنید.'],
  anotherProduct: ['Add another product grade', 'افزودن گرید دیگر همین ماده'],
  productInstance: ['Ingredient product {number}', 'محصول جزء {number}'],
  demoScope: ['Educational example with assumed input values. Editing the example requires product SDS evidence.', 'نمونهٔ آموزشی با مقادیر فرضی. با تغییر نمونه، مستندات SDS محصول لازم می‌شود.'],
  legacyRestored: ['Old report inputs restored as a draft. The older file has no frozen results or product-linked SDS. Reassess using the current method.', 'ورودی‌های گزارش قدیمی به‌صورت پیش‌نویس بازیابی شدند. آن نسخه نتیجهٔ ثابت و SDS متصل به محصول ندارد. با روش فعلی دوباره بررسی کنید.'],
  rulesVersion: ['Rules version', 'نسخهٔ قواعد'],
  evidenceTitle: ['Documented mixture hazards', 'شواهد مستند خطرهای مخلوط'],
  evidenceHint: ['Record findings from the exact mixture SDS or test report. These findings are reproduced as entered. Add the source and its revision or test date.', 'یافته‌های SDS یا گزارش آزمون همین مخلوط را ثبت کنید. این یافته‌ها به همان صورت واردشده نمایش داده می‌شوند. منبع و تاریخ ویرایش یا آزمون را وارد کنید.'],
  evidenceSource: ['HTTPS source link', 'پیوند HTTPS منبع'],
  evidenceRevision: ['Source revision or test date', 'تاریخ ویرایش منبع یا آزمون'],
  evidenceIncomplete: ['Enter a valid HTTPS source and a revision or test date for the documented hazard findings.', 'برای یافته‌های مستند، پیوند HTTPS معتبر و تاریخ ویرایش یا آزمون وارد کنید.'],
  evidenceOral: ['Acute toxicity · oral', 'سمیت حاد از راه بلع'],
  evidenceDermal: ['Acute toxicity · dermal', 'سمیت حاد از راه پوست'],
  evidenceInhalation: ['Acute toxicity · inhalation', 'سمیت حاد از راه تنفس'],
  evidenceSensitization: ['Respiratory / skin sensitization and skin uptake', 'حساسیت‌زایی تنفسی یا پوستی و جذب پوستی'],
  evidenceOrgan: ['Target-organ and chronic effects', 'آثار اندام هدف و آثار مزمن'],
  evidencePhysical: ['Physical hazards and measured data (e.g. flash point and unit)', 'خطرهای فیزیکی و دادهٔ اندازه‌گیری‌شده (مانند نقطهٔ اشتعال و واحد)'],
  evidenceUnavailable: ['No documented findings recorded for these endpoints.', 'برای این پیامدها یافتهٔ مستندی ثبت نشده است.'],
  registryScope: ['The built-in Annex VI list covers selected entries. Check the exact supplier SDS and applicable Annex VI entry for every ingredient.', 'فهرست داخلی بخشی از مدخل‌های پیوست VI را پوشش می‌دهد. SDS دقیق تأمین‌کننده و مدخل کاربردپذیر را برای هر جزء بررسی کنید.'],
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
  notAssessed: ['The calculation covers skin and eye endpoints only. Mixture flammability, reactivity and reaction products, inhalation and other systemic toxicity, and environmental hazards need separate assessment. Supplier or test findings and workplace measurements can be recorded separately.', 'این محاسبه فقط اثرات پوستی و چشمی را پوشش می‌دهد. اشتعال‌پذیری، واکنش‌پذیری و محصولات واکنش، سمیت تنفسی و دیگر اثرات سیستمیک و خطرات زیست‌محیطی مخلوط به ارزیابی جداگانه نیاز دارند. یافته‌های تأمین‌کننده یا آزمون و اندازه‌گیری‌های محیط کار جداگانه ثبت می‌شوند.'],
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
function readSavedRecord() {
  const value = JSON.parse(localStorage.getItem(recordKey) || 'null');
  if (!Array.isArray(value?.rows)) return null;
  if (value.version === 1 && Number.isFinite(Date.parse(value.review?.reviewedAt))) return value;
  if (value.version === 2 && Array.isArray(value.products) && value.report?.rulesVersion &&
      Number.isFinite(Date.parse(value.report.reviewedAt))) return value;
  return null;
}

function storeRecord(record) {
  localStorage.setItem(recordKey, JSON.stringify(record));
}

function downloadReport(text, date) {
  const url = URL.createObjectURL(new Blob(['\ufeff', text], {type: 'text/plain;charset=utf-8'}));
  const download = document.createElement('a');
  download.href = url;
  download.download = `chemical-project-${date.slice(0, 10)}.txt`;
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
