<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Path } from '$app/types';
	import * as m from '$lib/paraglide/messages';
	import { extractLocaleFromUrl, localizeHref } from '$lib/paraglide/runtime';
	import type { SupportedLocale } from '@packages/seo';

	const locale = $derived(extractLocaleFromUrl(page.url.href) as SupportedLocale);
</script>

<div class="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8 lg:pb-24">
	<section
		aria-labelledby="capabilities-contact"
		class="rounded-xl bg-accent-700 px-6 py-9 text-text-on-accent sm:p-10 lg:px-14 lg:py-12"
	>
		<h2
			id="capabilities-contact"
			class="max-w-3xl text-3xl font-bold text-text-on-accent lg:text-4xl"
		>
			{m.capabilities_cta_heading()}
		</h2>
		<p class="mt-4 max-w-3xl leading-relaxed text-accent-100">{m.capabilities_cta_body()}</p>
		<p class="mt-2 leading-relaxed text-accent-100">{m.capabilities_cta_response()}</p>
		<a
			href={resolve(localizeHref('/contact/?type=b2b', { locale }).slice(1) as Path)}
			class="mt-6 inline-flex min-h-11 items-center justify-center rounded-md bg-accent-100 px-6 py-3 font-medium text-accent-800 transition-colors hover:bg-accent-200 focus-visible:ring-2 focus-visible:ring-accent-200 focus-visible:ring-offset-2 focus-visible:ring-offset-accent-700 focus-visible:outline-none"
		>
			{m.capabilities_cta()}
		</a>
	</section>
</div>
