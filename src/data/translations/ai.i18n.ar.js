const aiI18nAr = {
	"ai-chat-title": "المساعد الذكي",
	"ai-chat-subtitle":
		"اطرح أسئلة عن بيانات مسابقتك أو اطلب معايير جديدة. لا يغيّر المساعد أي شيء بنفسه: أنت تراجع اقتراحاته وتطبّقها.",

	// Daily message limit
	"ai-chat-usage-left": "المتبقي اليوم: {{remaining}} من {{limit}} رسالة",
	"ai-chat-usage-resets": "يتجدد الحد في {{time}}",
	"ai-chat-usage-link": "فتح المساعد الذكي",

	// Empty state
	"ai-chat-empty-title": "اسأل المساعد عن مسابقتك",
	"ai-chat-empty-hint": "اختر أحد الأسئلة التالية أو اكتب سؤالك.",
	"ai-chat-example-leader": "من يتصدر المسابقة؟",
	"ai-chat-example-criterion": "أي معيار لديه أقل نسبة إنجاز؟",
	"ai-chat-example-countries": "كم عدد الأعضاء في كل دولة؟",
	"ai-chat-example-groups": "أي مجموعة لديها أعلى متوسط نقاط؟",
	"ai-chat-example-propose": "أضف معياراً لقراءة صفحات من القرآن",

	// Messages
	"ai-chat-assistant": "المساعد الذكي",
	"ai-chat-thinking": "جارٍ التفكير...",
	"ai-chat-messages-label": "المحادثة",

	// Composer
	"ai-chat-input-label": "رسالتك",
	"ai-chat-input-placeholder": "اسأل عن الأعضاء أو المجموعات أو المعايير أو النقاط...",
	"ai-chat-input-hint": "اضغط Enter للإرسال، وShift+Enter لسطر جديد.",
	"ai-chat-send": "إرسال",
	"ai-chat-counter": "{{length}} / {{max}}",

	// Loading and error states
	"ai-chat-load-error-title": "تعذر تحميل المحادثة",
	"ai-chat-load-error-generic": "حدث خطأ أثناء تحميل المحادثة.",
	"ai-chat-retry": "حاول مرة أخرى",
	"ai-chat-error-quota": "تم استخدام كل رسائل اليوم ({{limit}}). يمكنك السؤال مجدداً بعد {{time}}.",
	"ai-chat-error-throttle": "ترسل الرسائل بسرعة كبيرة. انتظر قليلاً ثم حاول مرة أخرى.",
	"ai-chat-error-unavailable": "المساعد غير متاح حالياً. لم تُحتسب رسالتك، يمكنك المحاولة مرة أخرى.",
	"ai-chat-error-not-configured": "المساعد الذكي غير مفعّل على هذا الخادم بعد.",
	"ai-chat-error-forbidden": "ليس لديك صلاحية لاستخدام المساعد الذكي.",
	"ai-chat-error-generic": "حدث خطأ ولم يتم إرسال رسالتك، حاول مرة أخرى.",

	// Criteria proposals (cards under the assistant's answers)
	"ai-chat-proposal-title": "المعايير المقترحة",
	"ai-chat-proposal-status-pending": "بانتظار القرار",
	"ai-chat-proposal-status-applied": "تم التطبيق",
	"ai-chat-proposal-status-dismissed": "تم التجاهل",
	"ai-chat-proposal-points": "النقاط: {{points}}",
	"ai-chat-proposal-new-section": "قسم جديد",
	"ai-chat-proposal-detail-number": "رقم من {{min}} إلى {{max}}",
	"ai-chat-proposal-detail-checkbox": "عند الاختيار: {{checked}} / عند عدمه: {{unchecked}}",
	"ai-chat-proposal-detail-multiline": "إجابة من عدة أسطر",
	"ai-chat-proposal-detail-singleline": "إجابة من سطر واحد",
	"ai-chat-proposal-detail-radio": "اختيار خيار واحد",
	"ai-chat-proposal-detail-multi": "اختيار أكثر من خيار",
	"ai-chat-proposal-detail-partial": "تُحتسب نقاط جزئية",
	"ai-chat-proposal-detail-radio-points": "اختيار خيار واحد، ويحصل العضو على نقاطه",
	"ai-chat-proposal-detail-multi-points": "اختيار أكثر من خيار، وتُجمع نقاطها",
	"ai-chat-proposal-correct": "الإجابة الصحيحة",
	"ai-chat-proposal-apply_zero": "تطبيق {{count}} معيار",
	"ai-chat-proposal-apply_one": "تطبيق معيار واحد",
	"ai-chat-proposal-apply_two": "تطبيق معيارين",
	"ai-chat-proposal-apply_few": "تطبيق {{count}} معايير",
	"ai-chat-proposal-apply_many": "تطبيق {{count}} معياراً",
	"ai-chat-proposal-apply_other": "تطبيق {{count}} معيار",
	"ai-chat-proposal-applying": "جارٍ التطبيق...",
	"ai-chat-proposal-dismiss": "تجاهل",
	"ai-chat-proposal-superseded": "حلّ محلّه اقتراح أحدث.",
	"ai-chat-proposal-created_zero": "لم يُنشأ أي معيار",
	"ai-chat-proposal-created_one": "تم إنشاء معيار واحد",
	"ai-chat-proposal-created_two": "تم إنشاء معيارين",
	"ai-chat-proposal-created_few": "تم إنشاء {{count}} معايير",
	"ai-chat-proposal-created_many": "تم إنشاء {{count}} معياراً",
	"ai-chat-proposal-created_other": "تم إنشاء {{count}} معيار",
	"ai-chat-proposal-applied-by": "طبّقه {{name}} في {{time}}",
	"ai-chat-proposal-open-criteria": "فتح صفحة المعايير",
	"ai-chat-proposal-dismissed-note": "تم تجاهل هذا الاقتراح.",
	"ai-chat-proposal-show-items": "عرض المعايير",
	"ai-chat-proposal-error-stale":
		"تغيّرت المسابقة بعد إعداد هذا الاقتراح، لذلك لم يُنشأ أي شيء. اطلب من المساعد اقتراحاً جديداً.",
	"ai-chat-proposal-error-item": "المعيار {{number}} ({{label}}): {{message}}",
	"ai-chat-proposal-error-conflict": "غيّر شخص آخر حالة هذا الاقتراح. تم تحديث المحادثة.",
	"ai-chat-proposal-error-network": "تعذر الاتصال بالخادم. تحقق من اتصالك ثم حاول مرة أخرى.",
	"ai-chat-proposal-error-generic": "حدث خطأ، حاول مرة أخرى.",
};

export default aiI18nAr;
