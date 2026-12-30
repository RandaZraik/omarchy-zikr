.pragma library
.import "Library.js" as Library
.import "Notifications.js" as Notifications
.import "State.js" as State

var UI = {
  en: {
    reader: "Read", library: "Library", settings: "Settings", search: "Search all %1 entries",
    previous: "Previous", next: "Next", favorite: "Favorite", unfavorite: "Remove favorite",
    copy: "Copy", copied: "Copied", details: "Source details", virtue: "Virtue",
    tapToCount: "Tap to count",
    automaticByTime: "Automatic by time",
    general: "General", morning: "Morning adhkar", evening: "Evening adhkar",
    purification: "Purification and wudu", home: "Home", mosque: "Mosque",
    prayer: "Prayer adhkar", afterPrayer: "After-prayer adhkar", sleep: "Sleep adhkar",
    hardship: "Worry and hardship", protection: "Protection and seeking refuge",
    illnessLoss: "Illness and loss", debt: "Debt relief",
    foodFasting: "Food and fasting", travel: "Travel adhkar",
    marriageChildren: "Marriage and children", windRain: "Wind and rain",
    hajjUmrah: "Hajj and Umrah", forgiveness: "Forgiveness and repentance",
    praise: "Tasbih and praise", remembrance: "Virtue of remembrance",
    quranic: "Qur'anic ayat and supplications",
    jawami: "Comprehensive Prophetic supplications",
    favorites: "Favorites", allEntries: "All", personal: "My adhkar",
    noResults: "No matching entries", noFavorites: "No favorites yet",
    noPersonal: "No personal entries yet",
    loadFailed: "Zikr · Saving paused",
    retryLoad: "Could not load saved data. Repair the files, then click to retry.",
    resume: "Resume", pause: "Pause",
    apply: "Apply", reset: "Reset", generalSettings: "General", contentSettings: "Zikr selection",
    displaySettings: "Top bar", notificationSettings: "Notifications",
    readerSettings: "Reader", appearanceSettings: "Appearance",
    interfaceLanguage: "Language", numeralsSetting: "Number format",
    barCollection: "Collection", orderSetting: "Bar order", barFormatSetting: "Text content",
    barWidthSetting: "Maximum length", contextSetting: "Show category",
    advanceSetting: "Change bar zikr", pauseOpenSetting: "Pause while reader is open",
    counterSetting: "Show repetition count", translationSetting: "Show translation",
    transliterationSetting: "Show transliteration", sourceSetting: "Open details by default",
    panelPositionSetting: "Panel position", textSizeSetting: "Text size",
    showBarTextSetting: "Show zikr text", notificationsEnabledSetting: "Enable notifications",
    notificationFrequencySetting: "Repeat every", notificationUnitSetting: "Time unit",
    notificationHourSetting: "Delivery hour", notificationDurationSecondsSetting: "Visible for (seconds)",
    interfaceFontSetting: "Bar and interface font", arabicFontSetting: "Arabic reader font",
    interfaceLanguageDescription: "Changes the plugin labels and settings; zikr text remains Arabic.",
    numeralsDescription: "Match the selected language or always use 0–9.",
    barFormatDescription: "Choose what appears for each zikr in the top bar.",
    barWidthDescription: "Shorten long text after this many characters.",
    contextDescription: "Add the category, such as Morning adhkar, before the text.",
    counterDescription: "Show progress such as 2/3 when a zikr repeats.",
    collectionDescription: "Choose the collection used by both the top bar and notifications.",
    orderDescription: "Move through bar entries sequentially or in random order.",
    advanceDescription: "Choose how long each zikr remains in the top bar.",
    pauseOpenDescription: "Keep the current zikr still while you read the panel.",
    translationDescription: "Show the English meaning below Arabic when the plugin uses English.",
    transliterationDescription: "Show Arabic pronunciation in Latin letters when available.",
    sourceDescription: "Open Qur'an references, hadith sources and grades, and virtue notes with the reader.",
    textSizeDescription: "Change the size of the main Arabic zikr text.",
    panelPositionDescription: "Open below the bar widget or in the center of the screen.",
    interfaceFontDescription: "Leave empty to follow the Omarchy interface font.",
    arabicFontDescription: "Leave empty to use Noto Naskh Arabic.",
    showBarTextDescription: "Turn off to keep a compact zikr icon in the top bar.",
    notificationsEnabledDescription: "Show a random zikr from the selected collection on your desktop.",
    notificationFrequencyDescription: "Choose the number of selected time units between notifications.",
    notificationUnitDescription: "Minutes and hours start from now; days use the delivery hour below.",
    notificationHourDescription: "Local time in 24-hour format: 0 is midnight and 12 is noon.",
    notificationDurationSecondsDescription: "How long each notification stays on screen.",
    fontPlaceholder: "Leave empty to use the default font",
    autoChoice: "System default", englishChoice: "English", arabicChoice: "Arabic",
    nativeChoice: "Native digits", latinChoice: "Latin digits (0–9)", sequentialChoice: "Sequential",
    shuffleChoice: "Random", arabicTextChoice: "Arabic text", translationChoice: "English translation",
    bothChoice: "Arabic + English", chapterChoice: "Category", compactChoice: "Compact",
    manualChoice: "Manual", minuteChoice: "1 minute", minutes2Choice: "2 minutes", minutes5Choice: "5 minutes",
    minutes15Choice: "15 minutes", minutes30Choice: "30 minutes", hourChoice: "1 hour",
    anchoredChoice: "Anchored to bar", centeredChoice: "Centered", smallChoice: "Small",
    mediumChoice: "Medium", largeChoice: "Large", minutesChoice: "Minutes",
    hoursChoice: "Hours", daysChoice: "Days",
    addPersonal: "Add personal zikr", editPersonal: "Edit personal zikr",
    deletePersonal: "Delete", deletePersonalPrompt: "Delete this personal zikr?",
    personalText: "Zikr text", personalTitle: "Title",
    personalTranslation: "English translation (optional)",
    personalNotes: "Notes or source (optional)", personalCategory: "Time or category",
    personalRepeat: "Repetitions", includeRotation: "Include in scheduled bar rotation",
    save: "Save", cancel: "Cancel", notes: "Notes", personalBadge: "Personal",
    exportPersonal: "Copy backup", importPersonal: "Import backup",
    backupCopied: "Personal entries copied", backupImported: "Personal entries imported",
    invalidBackup: "Clipboard does not contain a valid Zikr backup",
    personalLimit: "The personal library is full",
    personalTextRequired: "Enter the zikr text",
    personalTextTooLong: "Zikr text is too long",
    personalTitleTooLong: "Title is too long",
    personalTranslationTooLong: "Translation is too long",
    personalNotesTooLong: "Notes are too long",
    personalRepeatInvalid: "Repetitions must be between 1 and 1000"
  },
  ar: {
    reader: "الذكر", library: "المكتبة", settings: "الإعدادات", search: "ابحث في %1 ذكرًا ودعاءً",
    previous: "السابق", next: "التالي", favorite: "إضافة للمفضلة", unfavorite: "إزالة من المفضلة",
    copy: "نسخ", copied: "نُسخ", details: "المصدر والتخريج", virtue: "الفضل",
    tapToCount: "اضغط للعدّ",
    automaticByTime: "تلقائي حسب الوقت",
    general: "عام", morning: "أذكار الصباح", evening: "أذكار المساء",
    purification: "الطهارة والوضوء", home: "دخول المنزل والخروج منه", mosque: "المسجد",
    prayer: "أذكار الصلاة", afterPrayer: "أذكار بعد الصلاة", sleep: "أذكار النوم",
    hardship: "الهم والكرب", protection: "التحصين والاستعاذة",
    illnessLoss: "المرض والمصيبة", debt: "قضاء الدين",
    foodFasting: "الطعام والصيام", travel: "أذكار السفر",
    marriageChildren: "الزواج والأبناء", windRain: "الريح والمطر",
    hajjUmrah: "الحج والعمرة", forgiveness: "الاستغفار والتوبة",
    praise: "التسبيح والتحميد والتهليل", remembrance: "فضل الذكر",
    quranic: "الآيات والأدعية القرآنية",
    jawami: "جوامع الدعاء النبوي",
    favorites: "المفضلة", allEntries: "الكل", personal: "أذكاري الشخصية",
    noResults: "لا توجد نتائج", noFavorites: "لا توجد مفضلة بعد",
    noPersonal: "لا توجد أذكار شخصية بعد",
    loadFailed: "ذِكر · الحفظ متوقف",
    retryLoad: "تعذّر تحميل البيانات المحفوظة. أصلح الملفات ثم انقر لإعادة المحاولة.",
    resume: "متابعة", pause: "إيقاف",
    apply: "تطبيق", reset: "استعادة الافتراضي", generalSettings: "عام", contentSettings: "اختيار الذكر",
    displaySettings: "الشريط العلوي", notificationSettings: "التنبيهات",
    readerSettings: "القارئ", appearanceSettings: "المظهر",
    interfaceLanguage: "اللغة", numeralsSetting: "شكل الأرقام",
    barCollection: "مجموعة الأذكار", orderSetting: "ترتيب الشريط", barFormatSetting: "محتوى النص",
    barWidthSetting: "الحد الأقصى للطول", contextSetting: "إظهار التصنيف",
    advanceSetting: "تغيير ذكر الشريط", pauseOpenSetting: "الإيقاف عند فتح القارئ",
    counterSetting: "إظهار عدّاد التكرار", translationSetting: "إظهار الترجمة",
    transliterationSetting: "إظهار النطق اللاتيني", sourceSetting: "فتح التفاصيل افتراضيًا",
    panelPositionSetting: "موضع النافذة", textSizeSetting: "حجم النص",
    showBarTextSetting: "إظهار نص الذكر", notificationsEnabledSetting: "تفعيل التنبيهات",
    notificationFrequencySetting: "التكرار كل", notificationUnitSetting: "الوحدة الزمنية",
    notificationHourSetting: "ساعة التنبيه", notificationDurationSecondsSetting: "مدة الظهور (بالثواني)",
    interfaceFontSetting: "خط الشريط والواجهة", arabicFontSetting: "خط النص العربي في القارئ",
    interfaceLanguageDescription: "تغيّر لغة الأزرار والإعدادات، ويبقى نص الذكر بالعربية.",
    numeralsDescription: "استخدم أرقامًا تناسب اللغة المختارة أو الأرقام 0–9 دائمًا.",
    barFormatDescription: "اختر ما يظهر لكل ذكر في الشريط العلوي.",
    barWidthDescription: "يُختصر النص الطويل بعد هذا العدد من المحارف.",
    contextDescription: "أضف التصنيف قبل النص، مثل أذكار الصباح.",
    counterDescription: "أظهر التقدّم مثل ٢/٣ عندما يتكرر الذكر.",
    collectionDescription: "اختر المجموعة المستخدمة في الشريط العلوي والتنبيهات.",
    orderDescription: "تنقّل بين أذكار الشريط بالتسلسل أو بترتيب عشوائي.",
    advanceDescription: "اختر مدة بقاء كل ذكر في الشريط العلوي.",
    pauseOpenDescription: "ثبّت الذكر الحالي أثناء قراءة النافذة.",
    translationDescription: "أظهر المعنى الإنجليزي تحت النص عند استخدام الإضافة بالإنجليزية.",
    transliterationDescription: "أظهر نطق العربية بالحروف اللاتينية عند توفره.",
    sourceDescription: "افتح مراجع الآيات ومصادر الأحاديث ودرجاتها وفضل الذكر مع نافذة القراءة.",
    textSizeDescription: "غيّر حجم نص الذكر العربي الرئيسي.",
    panelPositionDescription: "افتح النافذة تحت الإضافة أو في وسط الشاشة.",
    interfaceFontDescription: "اتركه فارغًا لاستخدام خط واجهة أوماركي.",
    arabicFontDescription: "اتركه فارغًا لاستخدام خط Noto Naskh Arabic.",
    showBarTextDescription: "عطّله لإظهار أيقونة ذكر صغيرة في الشريط العلوي بدل النص.",
    notificationsEnabledDescription: "أظهر ذكرًا عشوائيًا من المجموعة المختارة على سطح المكتب.",
    notificationFrequencyDescription: "اختر عدد الوحدات الزمنية بين التنبيهات.",
    notificationUnitDescription: "تبدأ الدقائق والساعات من الآن، أما الأيام فتستخدم ساعة التنبيه أدناه.",
    notificationHourDescription: "حسب توقيتك المحلي بنظام ٢٤ ساعة: ٠ منتصف الليل و١٢ الظهر.",
    notificationDurationSecondsDescription: "مدة بقاء كل تنبيه ظاهرًا على الشاشة.",
    fontPlaceholder: "اتركه فارغًا لاستخدام الخط الافتراضي",
    autoChoice: "افتراضي النظام", englishChoice: "الإنجليزية", arabicChoice: "العربية",
    nativeChoice: "الأرقام المحلية", latinChoice: "الأرقام اللاتينية (0–9)", sequentialChoice: "بالتسلسل",
    shuffleChoice: "عشوائي", arabicTextChoice: "النص العربي", translationChoice: "الترجمة الإنجليزية",
    bothChoice: "العربية والإنجليزية", chapterChoice: "التصنيف", compactChoice: "مختصر",
    manualChoice: "يدوي", minuteChoice: "دقيقة واحدة", minutes2Choice: "دقيقتان", minutes5Choice: "٥ دقائق",
    minutes15Choice: "١٥ دقيقة", minutes30Choice: "٣٠ دقيقة", hourChoice: "ساعة واحدة",
    anchoredChoice: "مرتبط بالشريط", centeredChoice: "وسط الشاشة", smallChoice: "صغير",
    mediumChoice: "متوسط", largeChoice: "كبير", minutesChoice: "دقائق",
    hoursChoice: "ساعات", daysChoice: "أيام",
    addPersonal: "إضافة ذكر شخصي", editPersonal: "تعديل الذكر الشخصي",
    deletePersonal: "حذف", deletePersonalPrompt: "حذف هذا الذكر الشخصي؟",
    personalText: "نص الذكر", personalTitle: "العنوان",
    personalTranslation: "الترجمة الإنجليزية (اختياري)",
    personalNotes: "ملاحظات أو مصدر (اختياري)", personalCategory: "الوقت أو التصنيف",
    personalRepeat: "عدد التكرار", includeRotation: "إدراجه في التناوب المجدول للشريط",
    save: "حفظ", cancel: "إلغاء", notes: "ملاحظات", personalBadge: "شخصي",
    exportPersonal: "نسخ نسخة احتياطية", importPersonal: "استيراد نسخة احتياطية",
    backupCopied: "نُسخت الأذكار الشخصية", backupImported: "استُوردت الأذكار الشخصية",
    invalidBackup: "لا تحتوي الحافظة على نسخة احتياطية صالحة",
    personalLimit: "مكتبة الأذكار الشخصية ممتلئة",
    personalTextRequired: "أدخل نص الذكر",
    personalTextTooLong: "نص الذكر طويل جدًا",
    personalTitleTooLong: "العنوان طويل جدًا",
    personalTranslationTooLong: "الترجمة طويلة جدًا",
    personalNotesTooLong: "الملاحظات طويلة جدًا",
    personalRepeatInvalid: "يجب أن يكون عدد التكرار بين ١ و١٠٠٠"
  }
}

var ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩"
var LANGUAGE_CHOICES = ["Auto", "English", "العربية"]
var NUMERAL_CHOICES = ["Native", "Latin"]
var BAR_FORMAT_CHOICES = ["Arabic", "Translation", "Both", "Chapter", "Compact"]
var INTERVAL_CHOICES = ["Manual", "1 minute", "2 minutes", "5 minutes", "15 minutes", "30 minutes", "1 hour"]
var PANEL_POSITION_CHOICES = ["Anchored", "Centered"]
var TEXT_SIZE_CHOICES = ["Small", "Medium", "Large"]
var SETTINGS_DEFAULTS = {
  language: "العربية", numerals: "Native", collection: "Automatic", order: "Shuffle",
  barFormat: "Arabic", maxCharacters: 72, showContext: true, showBarText: true,
  interval: "2 minutes",
  pauseWhileOpen: true, showCounter: true, showTranslation: true,
  showTransliteration: false, showSource: false, panelPosition: "Anchored",
  textSize: "Medium", fontFamily: "", arabicFontFamily: "",
  notificationsEnabled: true, notificationFrequency: Notifications.DEFAULT_FREQUENCY,
  notificationUnit: Notifications.DEFAULT_UNIT, notificationHour: Notifications.DEFAULT_HOUR,
  notificationDurationSeconds: Notifications.DEFAULT_DURATION_SECONDS
}

function booleanValue(value, fallback) {
  if (value === true || value === "true") return true
  if (value === false || value === "false") return false
  return fallback === true
}

function normalizeLanguage(value, localeName) {
  var selected = Library.normalizedChoice(value, LANGUAGE_CHOICES, SETTINGS_DEFAULTS.language)
  if (selected === "العربية") return "ar"
  if (selected === "English") return "en"
  return Library.asString(localeName).toLowerCase().indexOf("ar") === 0 ? "ar" : "en"
}

function normalizeNumerals(value) {
  return Library.normalizedChoice(value, NUMERAL_CHOICES, SETTINGS_DEFAULTS.numerals)
}

function definitionOption(definition, language) {
  return {
    value: definition.value,
    label: text(definition.key, language),
    icon: definition.icon || "",
    dividerBefore: definition.dividerBefore === true
  }
}

function collectionSettingOptions(language) {
  return Library.collectionDefinitions().map(function(definition) {
    return definitionOption(definition, language)
  })
}

function libraryFilterOptions(language) {
  return Library.libraryFilterDefinitions().map(function(definition) {
    return definitionOption(definition, language)
  })
}

function settingsDefaults() {
  return SETTINGS_DEFAULTS
}

function settingOptions(values, labels, language) {
  return values.map(function(value, index) {
    return { value: value, label: text(labels[index], language) }
  })
}

function settingsFields(language) {
  var lang = language === "ar" ? "ar" : "en"
  var barFormats = lang === "en" ? BAR_FORMAT_CHOICES : ["Arabic", "Chapter", "Compact"]
  var barFormatLabels = lang === "en"
    ? ["arabicTextChoice", "translationChoice", "bothChoice", "chapterChoice", "compactChoice"]
    : ["arabicTextChoice", "chapterChoice", "compactChoice"]
  var barTextVisible = { key: "showBarText", values: [true, "true"] }
  var notificationsVisible = { key: "notificationsEnabled", values: [true, "true"] }
  var dayNotificationsVisible = [notificationsVisible,
    { key: "notificationUnit", values: [Notifications.UNIT_DAYS] }]
  var fields = [
    { group: text("generalSettings", lang), key: "language", type: "enum",
      label: text("interfaceLanguage", lang), options: settingOptions(
        LANGUAGE_CHOICES, ["autoChoice", "englishChoice", "arabicChoice"], lang),
      description: text("interfaceLanguageDescription", lang) },
    { group: text("generalSettings", lang), key: "numerals", type: "enum",
      label: text("numeralsSetting", lang), options: settingOptions(
        NUMERAL_CHOICES, ["nativeChoice", "latinChoice"], lang),
      description: text("numeralsDescription", lang) },
    { group: text("contentSettings", lang), key: "collection", type: "enum",
      label: text("barCollection", lang), options: collectionSettingOptions(lang),
      description: text("collectionDescription", lang) },
    { group: text("contentSettings", lang), key: "order", type: "enum",
      label: text("orderSetting", lang), options: settingOptions(
        State.ORDER_CHOICES, ["sequentialChoice", "shuffleChoice"], lang),
      description: text("orderDescription", lang) },

    { group: text("displaySettings", lang), key: "showBarText", type: "boolean",
      label: text("showBarTextSetting", lang), description: text("showBarTextDescription", lang) },
    { group: text("displaySettings", lang), key: "barFormat", type: "enum",
      label: text("barFormatSetting", lang), options: settingOptions(
        barFormats, barFormatLabels, lang),
      visibleWhen: barTextVisible,
      description: text("barFormatDescription", lang) },
    { group: text("displaySettings", lang), key: "showContext", type: "boolean",
      visibleWhen: barTextVisible,
      label: text("contextSetting", lang), description: text("contextDescription", lang) },
    { group: text("displaySettings", lang), key: "showCounter", type: "boolean",
      visibleWhen: barTextVisible,
      label: text("counterSetting", lang), description: text("counterDescription", lang) },
    { group: text("displaySettings", lang), key: "maxCharacters", type: "integer",
      label: text("barWidthSetting", lang), minimum: 12, maximum: 160, step: 2,
      visibleWhen: barTextVisible,
      description: text("barWidthDescription", lang) },
    { group: text("displaySettings", lang), key: "interval", type: "enum",
      label: text("advanceSetting", lang), options: settingOptions(
        INTERVAL_CHOICES,
        ["manualChoice", "minuteChoice", "minutes2Choice", "minutes5Choice", "minutes15Choice", "minutes30Choice", "hourChoice"], lang),
      description: text("advanceDescription", lang) },
    { group: text("displaySettings", lang), key: "pauseWhileOpen", type: "boolean",
      label: text("pauseOpenSetting", lang), description: text("pauseOpenDescription", lang) },

    { group: text("notificationSettings", lang), key: "notificationsEnabled", type: "boolean",
      label: text("notificationsEnabledSetting", lang), description: text("notificationsEnabledDescription", lang) },
    { group: text("notificationSettings", lang), key: "notificationFrequency", type: "integer",
      label: text("notificationFrequencySetting", lang), minimum: Notifications.MIN_FREQUENCY,
      maximum: Notifications.MAX_FREQUENCY, step: 1,
      visibleWhen: notificationsVisible,
      description: text("notificationFrequencyDescription", lang) },
    { group: text("notificationSettings", lang), key: "notificationUnit", type: "enum",
      label: text("notificationUnitSetting", lang), options: settingOptions(
        Notifications.UNIT_CHOICES, ["minutesChoice", "hoursChoice", "daysChoice"], lang),
      visibleWhen: notificationsVisible,
      description: text("notificationUnitDescription", lang) },
    { group: text("notificationSettings", lang), key: "notificationHour", type: "integer",
      label: text("notificationHourSetting", lang), minimum: Notifications.MIN_HOUR,
      maximum: Notifications.MAX_HOUR, step: 1,
      visibleWhen: dayNotificationsVisible,
      description: text("notificationHourDescription", lang) },
    { group: text("notificationSettings", lang), key: "notificationDurationSeconds", type: "integer",
      label: text("notificationDurationSecondsSetting", lang), minimum: Notifications.MIN_DURATION_SECONDS,
      maximum: Notifications.MAX_DURATION_SECONDS, step: 1,
      visibleWhen: notificationsVisible,
      description: text("notificationDurationSecondsDescription", lang) },

    { group: text("readerSettings", lang), key: "showTranslation", type: "boolean",
      label: text("translationSetting", lang), description: text("translationDescription", lang) },
    { group: text("readerSettings", lang), key: "showTransliteration", type: "boolean",
      label: text("transliterationSetting", lang), description: text("transliterationDescription", lang) },
    { group: text("readerSettings", lang), key: "showSource", type: "boolean",
      label: text("sourceSetting", lang), description: text("sourceDescription", lang) },
    { group: text("readerSettings", lang), key: "textSize", type: "enum",
      label: text("textSizeSetting", lang), options: settingOptions(
        TEXT_SIZE_CHOICES, ["smallChoice", "mediumChoice", "largeChoice"], lang),
      description: text("textSizeDescription", lang) },

    { group: text("appearanceSettings", lang), key: "panelPosition", type: "enum",
      label: text("panelPositionSetting", lang), options: settingOptions(
        PANEL_POSITION_CHOICES, ["anchoredChoice", "centeredChoice"], lang),
      description: text("panelPositionDescription", lang) },
    { group: text("appearanceSettings", lang), key: "fontFamily", type: "string",
      label: text("interfaceFontSetting", lang), placeholder: text("fontPlaceholder", lang),
      description: text("interfaceFontDescription", lang) },
    { group: text("appearanceSettings", lang), key: "arabicFontFamily", type: "string",
      label: text("arabicFontSetting", lang), placeholder: text("fontPlaceholder", lang),
      description: text("arabicFontDescription", lang) }
  ]
  return fields.filter(function(field) {
    return lang === "en" || (field.key !== "showTranslation" && field.key !== "showTransliteration")
  })
}

function normalizeBarFormat(value) {
  return Library.normalizedChoice(value, BAR_FORMAT_CHOICES, SETTINGS_DEFAULTS.barFormat)
}

function normalizePanelPosition(value) {
  return Library.normalizedChoice(value, PANEL_POSITION_CHOICES, SETTINGS_DEFAULTS.panelPosition)
}

function normalizeTextSize(value) {
  return Library.normalizedChoice(value, TEXT_SIZE_CHOICES, SETTINGS_DEFAULTS.textSize)
}

function normalizeInterval(value) {
  return Library.normalizedChoice(value, INTERVAL_CHOICES, SETTINGS_DEFAULTS.interval)
}

function intervalMilliseconds(value) {
  var normalized = normalizeInterval(value)
  if (normalized === "1 minute") return 60000
  if (normalized === "2 minutes") return 120000
  if (normalized === "5 minutes") return 300000
  if (normalized === "15 minutes") return 900000
  if (normalized === "30 minutes") return 1800000
  if (normalized === "1 hour") return 3600000
  return 0
}

function text(key, language) {
  var table = UI[language] || UI.en
  return table[key] || UI.en[key] || key
}

function searchPlaceholder(language, numerals, count) {
  var total = Library.clampInteger(
    count, 0, Library.maximumEntryCount(), Library.builtInEntryCount())
  return text("search", language).replace("%1", localizeNumber(total, language, numerals))
}

function localizeNumber(value, language, numerals) {
  var result = String(value)
  if (language !== "ar" || normalizeNumerals(numerals) === "Latin") return result
  return result.replace(/[0-9]/g, function(digit) { return ARABIC_DIGITS[Number(digit)] })
}

function progressText(current, total, language, numerals) {
  var result = localizeNumber(current, language, numerals) + "/"
    + localizeNumber(total, language, numerals)
  return language === "ar" ? "\u2066" + result + "\u2069" : result
}

function oneLine(value) {
  return Library.asString(value).replace(/\s+/g, " ").trim()
}

function truncateText(value, maximum) {
  var limit = Math.max(1, Math.round(Number(maximum) || 1))
  return truncateClusterArray(characterClusters(oneLine(value)), limit)
}

function categoryText(entry, language) {
  if (!entry) return ""
  if (entry.personal) {
    var personalKey = Library.personalCategoryKey(entry.personalCategory)
    var badge = text("personalBadge", language)
    return entry.personalTitle
      ? entry.personalTitle + " · " + badge
      : badge + " · " + text(personalKey, language)
  }
  return language === "en" && entry.chapterEn ? entry.chapterEn : entry.chapterAr
}

function barCategoryText(entry, language) {
  if (!entry || !entry.personal) return categoryText(entry, language)
  return entry.personalTitle || text(Library.personalCategoryKey(entry.personalCategory), language)
}

function searchAliases(entry) {
  if (!entry || !entry.personal) return ""
  var categoryKey = Library.personalCategoryKey(entry.personalCategory)
  return [entry.personalTitle, text("personalBadge", "ar"), text("personalBadge", "en"),
    text(categoryKey, "ar"), text(categoryKey, "en")].join(" ")
}

function contextLabel(entry, language) {
  if (!entry) return ""
  var value = barCategoryText(entry, language)
  return oneLine(value).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/ـ/g, "")
}

function characterClusters(value) {
  var result = []
  Array.from(value).forEach(function(character) {
    if (/^[\u0300-\u036F\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]$/.test(character)
        && result.length > 0) {
      result[result.length - 1] += character
    } else {
      result.push(character)
    }
  })
  return result
}

function truncateClusterArray(clusters, maximum) {
  if (clusters.length <= maximum) return clusters.join("")
  if (maximum === 1) return "…"
  return clusters.slice(0, Math.max(1, maximum - 1)).join("").replace(/\s+$/, "") + "…"
}

function barContent(entry, format, language) {
  if (!entry) return language === "ar" ? "لا توجد أذكار" : "No entries"
  var selected = normalizeBarFormat(format)
  if (selected === "Translation" && language === "en") return entry.translation || entry.arabic
  if (selected === "Both" && language === "en")
    return entry.translation ? entry.arabic + "  ·  " + entry.translation : entry.arabic
  if (selected === "Chapter") return barCategoryText(entry, language)
  if (selected === "Compact") return language === "ar" ? "ذِكر" : "Zikr"
  return entry.arabic
}

function composeBarText(content, context, counter, limit) {
  var maximum = Library.clampInteger(limit, 12, 160, 72)
  var suffix = counter === "" ? "" : "  " + oneLine(counter)
  var bodyLimit = Math.max(1, maximum - characterClusters(suffix).length)
  var bodyClusters = characterClusters(oneLine(content))
  var contextText = oneLine(context)
  if (contextText !== "") {
    var prefixClusters = characterClusters(contextText + "  │  ")
    var minimumContent = Math.min(16, bodyClusters.length)
    if (prefixClusters.length + minimumContent <= bodyLimit)
      bodyClusters = prefixClusters.concat(bodyClusters)
  }
  return truncateClusterArray(bodyClusters, bodyLimit) + suffix
}

function containsArabic(value) {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(Library.asString(value))
}

function personalCategoryOptions(language) {
  return Library.personalCategoryDefinitions().map(function(definition) {
    return definitionOption(definition, language)
  })
}

function tooltipText(entry, currentCount, language, numerals) {
  if (!entry) return text("noFavorites", language)
  var progress = progressText(currentCount, entry.repeatCount, language, numerals)
  var chapter = categoryText(entry, language)
  var result = oneLine(entry.arabic) + "\n" + chapter + "  ·  " + progress
  if (language === "en" && entry.translation) result += "\n" + oneLine(entry.translation)
  return result
}

function textSizeMultiplier(value) {
  var normalized = normalizeTextSize(value)
  return normalized === "Small" ? 0.86 : normalized === "Large" ? 1.18 : 1
}
