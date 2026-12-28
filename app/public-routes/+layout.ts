import { publicDirectoryIndex } from '$lib/public/urls';

export const prerender = true;
export const trailingSlash = publicDirectoryIndex ? 'always' : 'never';
