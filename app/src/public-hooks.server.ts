import type { Handle } from '@sveltejs/kit';
import { LANGUAGE_METADATA } from '$lib/i18n/languages';
import { languageForPath } from '$lib/public/registry';
import { publicPathname } from '$lib/public/urls';

export const handle: Handle = ({ event, resolve }) => {
	const language = LANGUAGE_METADATA[languageForPath(publicPathname(event.url.pathname))].locale;
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('<html lang="en">', `<html lang="${language}">`)
	});
};
