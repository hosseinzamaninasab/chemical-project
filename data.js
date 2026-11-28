'use strict';

const ui = {
  skip: ['Skip to calculator', 'رفتن به محاسبه‌گر'],
  brand: ['Chemical Project', 'پروژهٔ شیمی'],
  navMix: ['Mixture', 'ترکیب'],
  navSds: ['SDS reference', 'مرجع SDS'],
  navPairs: ['Compatibility', 'سازگاری'],
  heroTag: ['Chemical safety workbench', 'میز کار ایمنی مواد شیمیایی'],
  heroTitle: ['Know your mixture.', 'ترکیب را بشناسید.'],
  heroText: ['Build a mixture, inspect chemical safety data, and check each pair for documented incompatibilities.', 'ترکیب را بسازید، داده‌های ایمنی مواد را بخوانید و ناسازگاری‌های مستند هر جفت را بررسی کنید.'],
  heroAction: ['Build a mixture', 'ساخت ترکیب'],
  mixTitle: ['Mixture composition', 'اجزای ترکیب'],
  mixIntro: ['Add two or more substances and enter their weight percentages.', 'دست‌کم دو ماده اضافه کنید و درصد وزنی هرکدام را وارد کنید.'],
  example: ['Load example', 'بارگذاری نمونه'],
  add: ['Add a chemical', 'افزودن ماده'],
  change: ['Change chemical', 'تغییر ماده'],
  total: ['Total composition', 'مجموع درصد وزنی'],
  complete: ['Composition totals 100%.', 'مجموع ترکیب ۱۰۰٪ است.'],
  remaining: ['{value} remaining', '{value} باقی‌مانده'],
  excess: ['{value} over the total', '{value} بیش از مقدار مجاز'],
  calcOptions: ['Skin and eye assessment settings', 'تنظیمات ارزیابی پوست و چشم'],
  calcExplain: ['Check Section 2 of the supplier SDS for each ingredient. Library values are starting references.', 'بخش ۲ برگهٔ ایمنی تأمین‌کننده را برای هر ماده بررسی کنید. مقادیر کتابخانه برای شروع بررسی‌اند.'],
  confirm: ['I verified the ingredient classifications and that EU CLP generic additivity applies. Specific limits, extreme pH, non-additive effects and applicable mixture or bridging data need separate review.', 'طبقه‌بندی مواد و کاربردپذیری قواعد عمومی جمع‌پذیری EU CLP را بررسی کرده‌ام. حدود اختصاصی، pH بسیار بالا یا پایین، اثرات غیرجمع‌پذیر و داده‌های آزمون مخلوط یا قیاس به بررسی جداگانه نیاز دارند.'],
  screen: ['Review mixture', 'بررسی ترکیب'],
  reset: ['Clear', 'پاک کردن'],
  report: ['Mixture report', 'گزارش ترکیب'],
  reportCaption: ['EU CLP · Annex I · Tables 3.2.3 and 3.3.3', 'پیوست I مقررات EU CLP، جدول‌های ۳٫۲٫۳ و ۳٫۳٫۳'],
  scope: ['This screen covers skin and eye endpoints only. Mixture flammability, reactivity, toxicity and environmental effects require separate assessment.', 'محاسبه فقط اثرات پوستی و چشمی را پوشش می‌دهد. اشتعال‌پذیری، واکنش‌پذیری، سمیت و اثرات زیست‌محیطی مخلوط جداگانه ارزیابی می‌شوند.'],
  awaiting: ['Awaiting review', 'در انتظار بررسی'],
  screened: ['Screened', 'غربال شد'],
  review: ['SDS review', 'مرور SDS'],
  chart: ['Composition', 'ترکیب'],
  chartEmpty: ['Add substances and percentages to see the composition here.', 'با افزودن مواد و تعیین درصدها، نمودار ترکیب اینجا نمایش داده می‌شود.'],
  section2: ['Section 2 · Mixture hazard screen', 'بخش ۲ | غربالگری خطر مخلوط'],
  section3: ['Section 3 · Ingredients', 'بخش ۳ | اجزای ترکیب'],
  skin: ['Skin corrosion / irritation', 'خوردگی یا تحریک پوست'],
  eye: ['Serious eye damage / irritation', 'آسیب جدی یا تحریک چشم'],
  threshold: ['Generic threshold not reached', 'به حد عمومی طبقه‌بندی نرسید'],
  skinFormula: ['Corrosive ingredients {raw} / 5%. Weighted irritation score {weighted} / 10.', 'مواد خورندهٔ پوست {raw} از ۵٪. امتیاز وزنی تحریک {weighted} از ۱۰.'],
  eyeFormula: ['Corrosive or eye-damaging ingredients {raw} / 3%. Weighted irritation score {weighted} / 10.', 'مواد خورنده یا آسیب‌رسان به چشم {raw} از ۳٪. امتیاز وزنی تحریک {weighted} از ۱۰.'],
  needConfirm: ['Confirm the generic additivity criteria in the assessment settings to calculate skin and eye thresholds.', 'برای محاسبهٔ آستانه‌های پوست و چشم، کاربردپذیری جمع‌پذیری را در تنظیمات ارزیابی تأیید کنید.'],
  needCodes: ['Verify skin and eye classifications for each ingredient in the assessment settings.', 'طبقه‌بندی پوست و چشم هر ماده را در تنظیمات ارزیابی بررسی و وارد کنید.'],
  minimum: ['Add at least two different ingredients.', 'دست‌کم دو مادهٔ متفاوت اضافه کنید.'],
  invalidPercent: ['Each ingredient needs a weight percentage above 0 and below 100, with up to three decimal places.', 'درصد وزنی هر ماده باید بیشتر از صفر و کمتر از ۱۰۰ باشد و حداکثر سه رقم اعشار داشته باشد.'],
  invalidTotal: ['Adjust the percentages to exactly 100%.', 'مجموع درصدها را به دقیقاً ۱۰۰٪ برسانید.'],
  duplicate: ['This chemical is already in the mixture.', 'این ماده قبلاً به ترکیب اضافه شده است.'],
  weight: ['Weight %', 'درصد وزنی'],
  remove: ['Remove {name}', 'حذف {name}'],
  openSds: ['View SDS reference for {name}', 'مرجع SDS برای {name}'],
  unclassified: ['Unclassified for this endpoint', 'برای این اثر طبقه‌بندی نشده'],
  unknown: ['Unknown', 'نامشخص'],
  noIngredients: ['Select ingredients to enter their SDS classifications.', 'برای وارد کردن طبقه‌بندی SDS، مواد را انتخاب کنید.'],
  reagent: ['Suggested chemicals', 'مواد پیشنهادی'],
  sdsTitle: ['Safety data reference', 'مرجع داده‌های ایمنی'],
  sdsIntro: ['Browse all 16 SDS sections and inspect available compound data and its sources.', 'هر ۱۶ بخش SDS را مرور کنید و داده‌های موجود و منابع اصلی هر ماده را ببینید.'],
  lookup: ['Find a chemical', 'جست‌وجوی ماده'],
  sdsEmpty: ['Search PubChem or select a mixture ingredient to inspect its safety data.', 'در PubChem جست‌وجو کنید یا یکی از اجزای ترکیب را برای مشاهدهٔ داده‌های ایمنی انتخاب کنید.'],
  selectReference: ['Reference chemical', 'مادهٔ مرجع'],
  sectionNav: ['SDS sections', 'بخش‌های SDS'],
  sectionSelect: ['Section', 'بخش'],
  referenceOnly: ['Compound annotations are reference data. Use the supplier SDS for the exact product, grade and jurisdiction.', 'داده‌های رکورد ماده جنبهٔ مرجع دارند. برای محصول، گرید و مقررات محل کار به SDS تأمین‌کننده رجوع کنید.'],
  originalLanguage: ['Source excerpts retain their original language.', 'گزیدهٔ داده‌ها به زبان اصلی منبع نمایش داده می‌شود.'],
  originalRecord: ['Full PubChem record', 'رکورد کامل PubChem'],
  lcss: ['PubChem laboratory safety sheet', 'برگهٔ ایمنی آزمایشگاهی PubChem'],
  supplier: ['Supplier SDS / product page', 'SDS یا صفحهٔ محصول تأمین‌کننده'],
  exactSupplierSds: ['Product-specific SDS', 'برگهٔ ایمنی محصول مشخص'],
  supplierRecord: ['Record the product SDS', 'ثبت SDS محصول'],
  supplierRecordHint: ['Use the exact product SDS to verify the grade, classification and applicable exposure controls. Save the report to keep these details with the mixture.', 'گرید، طبقه‌بندی و اقدامات کنترل مواجهه را از SDS همان محصول بررسی کنید. برای نگهداری این مشخصات همراه ترکیب، گزارش را ذخیره کنید.'],
  sdsProductName: ['Product name', 'نام محصول'],
  sdsSupplier: ['Supplier', 'نام تأمین‌کننده'],
  sdsProductId: ['Grade or product ID', 'گرید یا شناسهٔ محصول'],
  sdsRevision: ['SDS revision date', 'تاریخ بازنگری SDS'],
  sdsExactUrl: ['Direct link to the product SDS', 'پیوند مستقیم به SDS محصول'],
  sdsSaveSupplier: ['Save SDS details', 'ذخیرهٔ مشخصات SDS'],
  sdsRemoveSupplier: ['Clear SDS details', 'پاک کردن مشخصات SDS'],
  sdsSupplierSaved: ['Product SDS details saved.', 'مشخصات SDS محصول ذخیره شد.'],
  sdsSupplierRemoved: ['Product SDS details cleared.', 'مشخصات SDS محصول پاک شد.'],
  sdsSupplierPartial: ['The product SDS record is incomplete.', 'اطلاعات برگهٔ ایمنی محصول کامل نیست.'],
  sdsFullSection: ['Full reference for this section', 'متن کامل مرجع این بخش'],
  sdsMoreSources: ['Show {count} more source cards', 'نمایش {count} کارت منبع دیگر'],
  exposureLimits: ['Occupational exposure limits', 'حدود مواجههٔ شغلی'],
  exposureLimitsIntro: ['Check the applicable limit, averaging period and units for your jurisdiction. The limits below apply to exposure measurements, not the percentage in a mixture.', 'حد مجاز، بازهٔ زمانی و واحد معتبر محل کار را بررسی کنید. حدود زیر به اندازه‌گیری مواجهه مربوط‌اند؛ درصد ماده در مخلوط نشان‌دهندهٔ میزان مواجهه نیست.'],
  exposureNoLimits: ['No limits with complete units were retrieved. Consult the supplier SDS and the applicable workplace authority.', 'حدی با واحد کامل دریافت نشد. به SDS تأمین‌کننده و مرجع معتبر محل کار رجوع کنید.'],
  exposureUnclearLimits: ['Some records have incomplete or ambiguous units. Verify the original values before use.', 'واحد بعضی رکوردها ناقص یا مبهم است. مقادیر اصلی را پیش از استفاده بررسی کنید.'],
  exposurePpe: ['Routine controls and personal protection', 'کنترل‌های کار روزمره و حفاظت فردی'],
  exposurePpeNote: ['Select controls for the actual task, exposure assessment and product SDS. Review engineering controls before selecting PPE.', 'کنترل‌ها را بر پایهٔ فعالیت، ارزیابی مواجهه و SDS محصول انتخاب کنید. پیش از انتخاب تجهیزات حفاظت فردی، کنترل‌های مهندسی را بررسی کنید.'],
  exposureEmergency: ['Emergency and specialist respiratory references', 'منابع شرایط اضطراری و حفاظت تنفسی تخصصی'],
  exposureEmergencyNote: ['Review these entries in the context of emergency response or a formal respiratory protection program.', 'این داده‌ها را در چارچوب پاسخ اضطراری یا برنامهٔ رسمی حفاظت تنفسی بررسی کنید.'],
  exposureOther: ['Other exposure references', 'سایر منابع مواجهه'],
  exposureRel: ['NIOSH recommended limit · United States', 'حد توصیه‌شدهٔ NIOSH · ایالات متحده'],
  exposurePel: ['OSHA permissible limit · United States', 'حد مجاز OSHA · ایالات متحده'],
  exposureCal: ['Cal/OSHA limit · California', 'حد Cal/OSHA · کالیفرنیا'],
  exposureEu: ['EU occupational exposure limit', 'حد مواجههٔ شغلی اتحادیهٔ اروپا'],
  exposureAuthorityUnknown: ['Confirm authority and jurisdiction at source.', 'مرجع و حوزهٔ اعتبار را در منبع بررسی کنید.'],
  exposurePeriodMissing: ['Check the averaging period at source.', 'بازهٔ زمانی را در منبع بررسی کنید.'],
  exposureRelPeriod: ['TWA covers up to a 10-hour workday during a 40-hour week, per NIOSH.', 'میانگین زمانی NIOSH برای روز کاری تا ۱۰ ساعت در هفتهٔ کاری ۴۰ ساعته است.'],
  exposurePelPeriod: ['OSHA TWA is 8 hours unless stated otherwise.', 'میانگین زمانی OSHA هشت‌ساعته است، مگر آنکه بازهٔ دیگری ذکر شده باشد.'],
  source: ['Source', 'منبع'],
  sourceFallback: ['PubChem source details', 'مشخصات منبع در PubChem'],
  noData: ['No matching annotations were available in PubChem for this section. Check the supplier’s SDS.', 'حاشیه‌نویسی مرتبطی در PubChem برای این بخش در دسترس نبود. SDS تأمین‌کننده را بررسی کنید.'],
  manualData: ['For this manually added chemical, use the product SDS for section-specific values.', 'برای این مادهٔ دستی، مقادیر هر بخش را از SDS محصول بررسی کنید.'],
  loading: ['Loading data from PubChem…', 'در حال دریافت داده از PubChem…'],
  loadError: ['PubChem could not be reached. Try again or open the original record.', 'ارتباط با PubChem برقرار نشد. دوباره تلاش کنید یا رکورد اصلی را باز کنید.'],
  partial: ['Some requested annotations could not be loaded.', 'بخشی از داده‌های درخواستی دریافت نشد.'],
  retry: ['Retry', 'تلاش دوباره'],
  identifiers: ['Identifiers', 'شناسه‌ها'],
  formula: ['Formula', 'فرمول'],
  mw: ['Molar mass', 'جرم مولی'],
  displayRows: ['Showing selected excerpts. See the full record for additional entries.', 'گزیده‌ای از داده‌ها نمایش داده شده است. داده‌های بیشتر در رکورد کامل آمده‌اند.'],
  reportedGhs: ['Ingredient GHS data · grouped by source', 'داده‌های GHS ماده، به تفکیک منبع'],
  pairTitle: ['Pairwise compatibility', 'مقایسهٔ سازگاری مواد'],
  pairIntro: ['Check selected pairs against a curated set of incompatibilities, reactive hazards and physical properties. Review each product’s SDS Section 10 before mixing.', 'جفت‌های انتخاب‌شده را با مجموعه‌ای از ناسازگاری‌ها، خطرهای واکنشی و ویژگی‌های فیزیکی مستند مقایسه کنید. پیش از اختلاط، بخش ۱۰ برگهٔ ایمنی هر محصول را بررسی کنید.'],
  pairsEmpty: ['Add two or more different chemicals to compare pairs.', 'دست‌کم دو مادهٔ متفاوت اضافه کنید تا مقایسهٔ جفت‌ها نمایش داده شود.'],
  incompatible: ['Documented incompatibility', 'ناسازگاری مستند'],
  reactive: ['Documented reaction hazard', 'خطر واکنش مستند'],
  miscible: ['Documented miscibility', 'امتزاج‌پذیری مستند'],
  soluble: ['Documented solubility', 'انحلال‌پذیری مستند'],
  unresolved: ['Compatibility undetermined', 'سازگاری نامشخص'],
  unresolvedDetail: ['The pair was not resolved by the reviewed sources. Before deciding, verify the exact product identities and check Section 10 of both SDSs and NOAA CAMEO.', 'منابع بررسی‌شده برای این جفت نتیجه‌ای ارائه نکردند. پیش از تصمیم‌گیری، هویت دقیق محصولات، بخش ۱۰ هر دو برگهٔ ایمنی و NOAA CAMEO را بررسی کنید.'],
  pairScope: ['Pair findings cover the cited substances and conditions. Evaluate the actual concentrations, product grades, temperature and additional ingredients before deciding on handling, storage or mixing. Solubility and miscibility describe physical properties only.', 'نتیجهٔ هر جفت به مواد و شرایط ذکرشده در منبع محدود است. برای تصمیم دربارهٔ کار با مواد، نگهداری یا اختلاط، غلظت واقعی، گرید محصول، دما و اجزای دیگر را بررسی کنید. انحلال‌پذیری و امتزاج‌پذیری ویژگی‌های فیزیکی‌اند.'],
  section10: ['Section 10 · {name}', 'بخش ۱۰ · {name}'],
  sdsRules: ['SDS format · REACH', 'ساختار SDS در REACH'],
  pickerTitle: ['Find a chemical', 'انتخاب مادهٔ شیمیایی'],
  searchLabel: ['Common Persian or English name, CAS number, or PubChem CID', 'نام رایج فارسی یا انگلیسی، شمارهٔ CAS یا شناسهٔ CID'],
  searchPlaceholder: ['Example: Ethanol or 64-17-5', 'مثال: اتانول یا ۶۴-۱۷-۵'],
  search: ['Search PubChem', 'جست‌وجو در PubChem'],
  suggestions: ['Suggested names from PubChem', 'نام‌های پیشنهادی PubChem'],
  invalidCas: ['This CAS number is invalid. Check its format and final check digit against the supplier SDS.', 'شمارهٔ CAS معتبر نیست. قالب و رقم پایانی را با SDS تأمین‌کننده تطبیق دهید.'],
  unknownPersianName: ['This Persian name is not in the local alias list. Try the English name, CAS number or CID from the supplier SDS.', 'این نام در فهرست نام‌های فارسی سایت نیست. نام انگلیسی، شمارهٔ CAS یا شناسهٔ CID را از SDS تأمین‌کننده وارد کنید.'],
  multipleCasResults: ['PubChem returned several records for this CAS number. Match the name and formula to your supplier SDS before selecting.', 'PubChem برای این شمارهٔ CAS چند رکورد برگرداند. قبل از انتخاب، نام و فرمول ماده را با SDS تأمین‌کننده تطبیق دهید.'],
  localCasMatch: ['This match comes from the local catalog while PubChem is unavailable. Verify it against your supplier SDS.', 'ارتباط با PubChem برقرار نشد و نتیجه از فهرست محلی است. آن را با SDS تأمین‌کننده تطبیق دهید.'],
  casUnavailable: ['CAS identifiers could not be loaded. Check the original record and your supplier SDS.', 'دریافت شماره‌های CAS ممکن نبود. رکورد اصلی و SDS تأمین‌کننده را بررسی کنید.'],
  casOptionsLabel: ['PubChem lists multiple CAS numbers. Use the number shown on the supplier SDS.', 'PubChem چند شمارهٔ CAS ثبت کرده است. شمارهٔ مندرج در SDS تأمین‌کننده را ملاک قرار دهید.'],
  noMatch: ['No compound found. Try a different name, CAS or CID, or add a manual record.', 'ماده‌ای پیدا نشد. نام یا شناسهٔ دیگری را امتحان کنید یا ماده را دستی وارد کنید.'],
  manual: ['Add from a supplier SDS', 'ورود دستی از SDS تأمین‌کننده'],
  chemicalName: ['Chemical name', 'نام ماده'],
  supplierUrl: ['Supplier SDS URL (optional)', 'نشانی SDS تأمین‌کننده (اختیاری)'],
  addManual: ['Use this chemical', 'انتخاب این ماده'],
  badUrl: ['Enter a valid HTTPS link to the supplier SDS.', 'نشانی معتبر HTTPS برگهٔ ایمنی را وارد کنید.'],
  close: ['Close', 'بستن'],
  chartMissing: ['Unallocated', 'باقی‌مانده']
};

const sdsSections = [
  ['Identification', 'شناسایی ماده و تأمین‌کننده', 'Product name, identifiers, intended uses and supplier emergency contact.', 'نام و شناسهٔ محصول، کاربرد و شمارهٔ اضطراری تأمین‌کننده.', ['CAS', 'Record Description']],
  ['Hazard identification', 'شناسایی خطرات', 'Classification, signal word, hazard pictograms and precautionary statements.', 'طبقه‌بندی خطر، کلمهٔ هشدار، پیکتوگرام‌ها و توصیه‌های احتیاطی.', ['GHS Classification', 'Hazards Summary']],
  ['Composition / ingredients', 'ترکیب و اطلاعات اجزا', 'Chemical identity, concentration and relevant impurities. Use the product SDS for formulation details.', 'هویت شیمیایی، غلظت و ناخالصی‌های مرتبط. جزئیات فرمول محصول در SDS تأمین‌کننده است.', ['Molecular Formula', 'Impurities']],
  ['First-aid measures', 'اقدامات کمک‌های اولیه', 'First-aid information by route of exposure and symptoms that may require medical attention.', 'کمک‌های اولیه بر اساس مسیر مواجهه و علائمی که ممکن است به مراقبت پزشکی نیاز داشته باشند.', ['First Aid Measures']],
  ['Firefighting measures', 'اقدامات اطفای حریق', 'Extinguishing media, combustion hazards and protective equipment for firefighters.', 'مواد خاموش‌کننده، خطرهای احتراق و تجهیزات حفاظت آتش‌نشانان.', ['Fire Fighting']],
  ['Accidental release measures', 'اقدامات در صورت نشت', 'Personal precautions, containment and cleanup.', 'احتیاط‌های فردی، مهار نشت و پاک‌سازی.', ['Accidental Release Measures']],
  ['Handling and storage', 'جابه‌جایی و نگهداری', 'Safe handling, storage conditions and segregation requirements.', 'کار ایمن با ماده، شرایط نگهداری و الزامات جداسازی.', ['Handling and Storage']],
  ['Exposure control / PPE', 'کنترل مواجهه و حفاظت فردی', 'Exposure limits, engineering controls and protective equipment. Check local limits.', 'حدود مواجهه، کنترل‌های مهندسی و تجهیزات حفاظت فردی. حدود معتبر محل کار را بررسی کنید.', ['Exposure Control and Personal Protection']],
  ['Physical and chemical properties', 'ویژگی‌های فیزیکی و شیمیایی', 'Reported properties such as appearance, flash point and solubility.', 'ویژگی‌های گزارش‌شده مانند ظاهر، نقطهٔ اشتعال و انحلال‌پذیری.', ['Experimental Properties']],
  ['Stability and reactivity', 'پایداری و واکنش‌پذیری', 'Incompatible materials, hazardous reactions, conditions to avoid and decomposition products.', 'مواد ناسازگار، واکنش‌های خطرناک، شرایط قابل اجتناب و محصولات تجزیه.', ['Stability and Reactivity']],
  ['Toxicological information', 'اطلاعات سم‌شناسی', 'Exposure routes and immediate or delayed toxic effects.', 'مسیرهای مواجهه و اثرات سمی فوری یا تأخیری.', ['Toxicological Information']],
  ['Ecological information', 'اطلاعات بوم‌شناختی', 'Ecotoxicity, persistence, mobility and bioaccumulation.', 'سمیت زیست‌محیطی، ماندگاری، تحرک و تجمع زیستی.', ['Ecological Information']],
  ['Disposal considerations', 'ملاحظات دفع', 'Waste characterisation and disposal guidance. Follow applicable waste rules.', 'شناسایی پسماند و راهنمای دفع. مقررات معتبر دفع پسماند را رعایت کنید.', ['Disposal Methods']],
  ['Transport information', 'اطلاعات حمل‌ونقل', 'UN number, hazard class, packing group and transport precautions where available.', 'شمارهٔ UN، کلاس خطر، گروه بسته‌بندی و احتیاط‌های حمل در صورت وجود داده.', ['Transport Information']],
  ['Regulatory information', 'اطلاعات مقرراتی', 'Regulatory listings and jurisdiction-specific requirements.', 'فهرست‌های مقرراتی و الزامات ویژهٔ هر حوزهٔ قضایی.', ['Regulatory Information']],
  ['Other information', 'سایر اطلاعات و بازنگری', 'Check the supplier SDS for the issue date, revision history and references.', 'تاریخ انتشار، سوابق بازنگری و مراجع برگه را در SDS تأمین‌کننده ببینید.', ['Other Safety Information']]
];

const starter = [
  {cid:180, name:'Acetone', fa:'استون', cas:'67-64-1', formula:'C3H6O', skin:'', eye:'H319', source:'https://www.sigmaaldrich.com/GB/en/product/sigald/179124'},
  {cid:3776, name:'Isopropanol', fa:'ایزوپروپانول', cas:'67-63-0', formula:'C3H8O', skin:'', eye:'H319', source:'https://www.sigmaaldrich.com/GB/en/product/sigald/190764'},
  {cid:962, name:'Water', fa:'آب', cas:'7732-18-5', formula:'H2O', skin:'', eye:'', source:'https://www.sigmaaldrich.com/sds/sigald/270733'},
  {cid:5234, name:'Sodium chloride', fa:'سدیم کلرید', cas:'7647-14-5', formula:'NaCl', skin:'', eye:'', source:'https://www.sigmaaldrich.com/GB/en/sds/sigald/s9888'},
  {cid:753, name:'Glycerol', fa:'گلیسرول', cas:'56-81-5', formula:'C3H8O3', skin:'', eye:'', source:'https://www.sigmaaldrich.com/GB/en/sds/sial/g9012'},
  {cid:176, name:'Acetic acid', fa:'اسید استیک', cas:'64-19-7', formula:'C2H4O2'},
  {cid:516892, name:'Sodium bicarbonate', fa:'سدیم بی‌کربنات', cas:'144-55-8', formula:'CHNaO3'},
  {cid:14798, name:'Sodium hydroxide', fa:'سدیم هیدروکسید', cas:'1310-73-2', formula:'NaOH'}
];

const hazards = {
  H225: ['Highly flammable liquid and vapour', 'مایع و بخار به‌شدت اشتعال‌پذیر'],
  H226: ['Flammable liquid and vapour', 'مایع و بخار اشتعال‌پذیر'],
  H290: ['May be corrosive to metals', 'ممکن است برای فلزات خورنده باشد'],
  H302: ['Harmful if swallowed', 'در صورت بلع زیان‌آور است'],
  H314: ['Causes severe skin burns and eye damage', 'باعث سوختگی شدید پوست و آسیب چشم می‌شود'],
  H315: ['Causes skin irritation', 'باعث تحریک پوست می‌شود'],
  H317: ['May cause an allergic skin reaction', 'ممکن است واکنش حساسیتی پوستی ایجاد کند'],
  H318: ['Causes serious eye damage', 'باعث آسیب جدی چشم می‌شود'],
  H319: ['Causes serious eye irritation', 'باعث تحریک شدید چشم می‌شود'],
  H335: ['May cause respiratory irritation', 'ممکن است دستگاه تنفسی را تحریک کند'],
  H336: ['May cause drowsiness or dizziness', 'ممکن است باعث خواب‌آلودگی یا سرگیجه شود'],
  EUH066: ['Repeated exposure may cause skin dryness or cracking', 'مواجههٔ مکرر ممکن است باعث خشکی یا ترک‌خوردگی پوست شود']
};

// PubChem CIDs identify the reviewed substances. Extend acid coverage only with verified identities.
const reviewedAcidCids = [176, 311, 313, 944, 1004, 1118];
const pairRules = [
  {
    first: [23665760, 24504], second: reviewedAcidCids, status: 'incompatible',
    description: ['Keep hypochlorite products away from acids. Mixing can create a serious inhalation hazard. Follow Section 10 of both product SDSs.', 'محصولات هیپوکلریتی را از اسیدها جدا نگه دارید. اختلاط می‌تواند خطر جدی استنشاقی ایجاد کند. بخش ۱۰ برگهٔ ایمنی هر دو محصول را رعایت کنید.'],
    source: 'CDC', url: 'https://www.cdc.gov/healthcare-associated-infections/hcp/cleaning-global/supplies-and-equipment.html'
  },
  {
    first: [23665760, 24504], second: [222], status: 'incompatible',
    description: ['Keep hypochlorite products away from ammonia and ammonia-based cleaners. Mixing can result in hazardous airborne exposure.', 'محصولات هیپوکلریتی را از آمونیاک و پاک‌کننده‌های حاوی آن جدا نگه دارید. اختلاط ممکن است باعث مواجههٔ خطرناک از راه تنفس شود.'],
    source: 'CDC', url: 'https://www.cdc.gov/healthcare-associated-infections/hcp/cleaning-global/supplies-and-equipment.html'
  },
  {
    first: [23665760], second: [784], status: 'incompatible',
    description: ['CDC lists hydrogen peroxide among materials incompatible with sodium hypochlorite bleach. Avoid mixing these products because the reaction can be vigorous.', 'CDC هیدروژن پراکسید را با سفیدکنندهٔ هیپوکلریت سدیم ناسازگار می‌داند. از اختلاط این محصولات خودداری کنید، چون واکنش ممکن است شدید باشد.'],
    source: 'CDC · Table 11', url: 'https://www.cdc.gov/MMWR/preview/mmwrhtml/su6101a1.htm#tab11'
  },
  {
    first: [14798], second: reviewedAcidCids, status: 'incompatible',
    description: ['NIOSH lists acids as incompatible with sodium hydroxide. Contact can release substantial heat. Follow both product SDSs when assessing segregation.', 'NIOSH اسیدها را با سدیم هیدروکسید ناسازگار می‌داند. تماس می‌تواند گرمای قابل‌توجهی آزاد کند. برای تصمیم دربارهٔ جداسازی، SDS هر دو محصول را بررسی کنید.'],
    source: 'NIOSH', url: 'https://www.cdc.gov/niosh/npg/npgd0565.html'
  },
  {
    first: [14798], second: [5359268], status: 'incompatible',
    description: ['NIOSH lists aluminum as incompatible with sodium hydroxide. Verify container and equipment materials against the product SDS.', 'NIOSH آلومینیوم را با سدیم هیدروکسید ناسازگار می‌داند. جنس ظرف و تجهیزات را با SDS محصول تطبیق دهید.'],
    source: 'NIOSH', url: 'https://www.cdc.gov/niosh/npg/npgd0565.html'
  },
  {
    first: [516892], second: reviewedAcidCids, status: 'incompatible',
    description: ['CAMEO lists acids as incompatible with sodium bicarbonate. Gas release can raise pressure in a closed container.', 'CAMEO اسیدها را با سدیم بی‌کربنات ناسازگار می‌داند. آزاد شدن گاز می‌تواند فشار ظرف بسته را بالا ببرد.'],
    source: 'NOAA CAMEO', url: 'https://cameochemicals.noaa.gov/chemical/21013'
  },
  {
    first: [14798], second: [962], status: 'reactive',
    description: ['Dissolving solid sodium hydroxide in water can release substantial heat and cause splashing. Review the actual product form and its SDS before dilution.', 'حل شدن سدیم هیدروکسید جامد در آب می‌تواند گرمای قابل‌توجه و خطر پاشش ایجاد کند. پیش از رقیق‌سازی، شکل واقعی محصول و SDS آن را بررسی کنید.'],
    source: 'ATSDR', url: 'https://wwwn.cdc.gov/TSP/MMG/MMGDetails.aspx?mmgid=246&toxid=45'
  },
  {
    first: [5234], second: [962], status: 'soluble',
    description: ['PubChem documents the solubility of sodium chloride in water. This evidence addresses dissolution only.', 'PubChem انحلال‌پذیری سدیم کلرید در آب را ثبت کرده است. این شواهد فقط به انحلال مربوط است.'],
    source: 'PubChem', url: 'https://pubchem.ncbi.nlm.nih.gov/compound/5234#section=Solubility'
  },
  {
    first: [180], second: [962], status: 'miscible',
    description: ['ATSDR reports that acetone is miscible with water. The mixture’s fire hazard requires separate assessment.', 'ATSDR امتزاج‌پذیری استون با آب را گزارش کرده است. خطر حریق مخلوط به ارزیابی جداگانه نیاز دارد.'],
    source: 'ATSDR', url: 'https://www.atsdr.cdc.gov/toxprofiles/tp21.pdf'
  },
  {
    first: [3776], second: [962], status: 'miscible',
    description: ['NIOSH lists isopropanol as miscible in water. The mixture’s fire hazard requires separate assessment.', 'NIOSH امتزاج‌پذیری ایزوپروپانول در آب را ثبت کرده است. خطر حریق مخلوط به ارزیابی جداگانه نیاز دارد.'],
    source: 'NIOSH', url: 'https://www.cdc.gov/niosh/npg/npgd0359.html'
  },
  {
    first: [702], second: [962], status: 'miscible',
    description: ['NIOSH lists ethanol as miscible in water. The mixture’s fire hazard requires separate assessment.', 'NIOSH امتزاج‌پذیری اتانول در آب را ثبت کرده است. خطر حریق مخلوط به ارزیابی جداگانه نیاز دارد.'],
    source: 'NIOSH', url: 'https://www.cdc.gov/niosh/npg/npgd0262.html'
  },
  {
    first: [753], second: [962], status: 'miscible',
    description: ['PubChem reports that glycerol is miscible with water. This evidence describes a physical property.', 'PubChem امتزاج‌پذیری گلیسرول با آب را گزارش کرده است. این داده فقط یک ویژگی فیزیکی را توصیف می‌کند.'],
    source: 'PubChem', url: 'https://pubchem.ncbi.nlm.nih.gov/compound/753#section=Solubility'
  }
];

function pairFindings(chemicals) {
  const findings = [];
  chemicals.forEach((a, index) => {
    for (const b of chemicals.slice(index + 1)) {
      const evidence = pairRules.find(({first, second}) =>
        (first.includes(a.cid) && second.includes(b.cid)) || (first.includes(b.cid) && second.includes(a.cid)));
      findings.push({a, b, status: evidence?.status || 'unresolved', evidence: evidence || null});
    }
  });
  const priority = {incompatible: 0, reactive: 1, miscible: 2, soluble: 2, unresolved: 3};
  return findings.sort((a, b) => priority[a.status] - priority[b.status]);
}
