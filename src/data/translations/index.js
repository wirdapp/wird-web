import adminI18nAr from "./admin.i18n.ar";
import adminI18nEn from "./admin.i18n.en";
import aiI18nAr from "./ai.i18n.ar";
import aiI18nEn from "./ai.i18n.en";
import contestResultsI18nAr from "./contest-results.i18n.ar";
import contestResultsI18nEn from "./contest-results.i18n.en";
import contestCriteriaI18nAr from "./contestCriteria.i18n.ar";
import contestCriteriaI18nEn from "./contestCriteria.i18n.en";
import contestInformationI18nAr from "./contestInformation.i18n.ar";
import contestInformationI18nEn from "./contestInformation.i18n.en";
import editProfileI18nAr from "./editProfile.i18n.ar";
import editProfileI18nEn from "./editProfile.i18n.en";
import groupsI18nAr from "./groups.i18n.ar";
import groupsI18nEn from "./groups.i18n.en";
import insightsI18nAr from "./insights.i18n.ar";
import insightsI18nEn from "./insights.i18n.en";
import loginAr from "./login.i18n.ar";
import loginEn from "./login.i18n.en";
import moderatorsI18nAr from "./moderators.i18n.ar";
import moderatorsI18nEn from "./moderators.i18n.en";
import navbarI18nAr from "./navbar.i18n.ar";
import navbarI18nEn from "./navbar.i18n.en";
import publicI18nAr from "./public.i18n.ar";
import publicI18nEn from "./public.i18n.en";
import reviewI18nAr from "./review.i18n.ar";
import reviewI18nEn from "./review.i18n.en";
import sharedAR from "./sharedAR.i18n.ar";
import sharedEN from "./sharedEN.i18n.en";
import sidebarI18nAr from "./sidebar.i18n.ar";
import sidebarI18nEn from "./sidebar.i18n.en";
import studentsI18nAr from "./students.i18n.ar";
import studentsI18nEn from "./students.i18n.en";

const translations = {
	en: {
		translation: {
			...loginEn,
			...moderatorsI18nEn,
			...groupsI18nEn,
			...studentsI18nEn,
			...contestCriteriaI18nEn,
			...contestInformationI18nEn,
			...editProfileI18nEn,
			...sidebarI18nEn,
			...sharedEN,
			...adminI18nEn,
			...reviewI18nEn,
			...contestResultsI18nEn,
			...navbarI18nEn,
			...publicI18nEn,
			...insightsI18nEn,
			...aiI18nEn,
		},
	},
	ar: {
		translation: {
			...loginAr,
			...moderatorsI18nAr,
			...groupsI18nAr,
			...studentsI18nAr,
			...contestCriteriaI18nAr,
			...contestInformationI18nAr,
			...editProfileI18nAr,
			...sidebarI18nAr,
			...sharedAR,
			...adminI18nAr,
			...reviewI18nAr,
			...contestResultsI18nAr,
			...navbarI18nAr,
			...publicI18nAr,
			...insightsI18nAr,
			...aiI18nAr,
		},
	},
};

export default translations;
