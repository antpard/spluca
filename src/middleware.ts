import { defineMiddleware } from 'astro:middleware';

const redirectHosts = new Set(['spluca.org', 'www.spluca.org']);

export const onRequest = defineMiddleware((context, next) => {
	const url = new URL(context.request.url);

	if (redirectHosts.has(url.hostname)) {
		url.hostname = 'mpaka.dev';
		url.protocol = 'https:';
		return Response.redirect(url, 301);
	}

	return next();
});
