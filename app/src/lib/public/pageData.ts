import type { Language } from '$lib/i18n/languages';

export interface LanguageLink {
	language: Language;
	path: string;
}

export interface PublicMapLink {
	id: string;
	label: string;
	path: string;
	advanced: boolean;
}

interface CommonPageData {
	language: Language;
	canonical: string;
	alternates: LanguageLink[];
	origin: string;
	indexable: boolean;
	title: string;
	description: string;
}

export interface CataloguePageData extends CommonPageData {
	kind: 'catalogue';
	heading: string;
	continent?: string;
	groups: { name: string; continent?: { id: string; path: string }; maps: PublicMapLink[] }[];
}

export interface AboutPageData extends CommonPageData {
	kind: 'about';
}

export interface MapPageData extends CommonPageData {
	kind: 'map';
	id: string;
	path: string;
	heading: string;
	geography: string;
	targets: { id: string; name: string; country?: string }[];
	facts: { id: string; lines: string[] }[];
	related: PublicMapLink[];
}

export type PublicPageData = AboutPageData | CataloguePageData | MapPageData;
