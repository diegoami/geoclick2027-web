import { base } from '$app/paths';

// Project Pages serves each prerendered directory at a path below the repository.
export function publicHref(path: string): string {
	if (!base) return path;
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
