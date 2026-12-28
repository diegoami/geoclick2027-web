import { base } from '$app/paths';

export const publicDirectoryIndex =
	!!base || import.meta.env.VITE_GEOCLICK_PUBLIC_DIRECTORY_INDEX === '1';

// Pages uses directory indexes at the project subpath and at the custom domain.
export function publicHref(path: string): string {
	if (!publicDirectoryIndex) return path;
	const suffixIndex = path.search(/[?#]/);
	const pathname = suffixIndex < 0 ? path : path.slice(0, suffixIndex);
	const suffix = suffixIndex < 0 ? '' : path.slice(suffixIndex);
	return base + (pathname.endsWith('/') ? pathname : pathname + '/') + suffix;
}

export function publicPathname(pathname: string): string {
	if (base && (pathname === base || pathname.startsWith(base + '/'))) {
		return pathname.slice(base.length) || '/';
	}
	return pathname;
}
