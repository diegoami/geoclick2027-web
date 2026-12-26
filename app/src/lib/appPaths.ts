import { resolve as kitResolve } from '$app/paths';
export { asset } from '$app/paths';

/** Shared controls can still link to a legacy activity URL when mounted without a public host. */
export function resolve(
	path: `/${string}`,
	params?: { mapId: string }
): ReturnType<typeof kitResolve> {
	return Reflect.apply(kitResolve, undefined, params ? [path, params] : [path]);
}
