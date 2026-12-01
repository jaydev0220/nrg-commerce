<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import CustomizationIllustration from './illustrations/CustomizationIllustration.svelte';
	import ManufacturingIllustration from './illustrations/ManufacturingIllustration.svelte';
	import SourcingIllustration from './illustrations/SourcingIllustration.svelte';

	const services = [
		{
			label: m.capabilities_manufacturing_label,
			title: m.capabilities_manufacturing_heading,
			description: m.capabilities_manufacturing,
			Illustration: ManufacturingIllustration
		},
		{
			label: m.capabilities_sourcing_label,
			title: m.capabilities_sourcing_heading,
			description: m.capabilities_sourcing,
			Illustration: SourcingIllustration
		},
		{
			label: m.capabilities_custom_label,
			title: m.capabilities_custom_heading,
			description: m.capabilities_custom,
			Illustration: CustomizationIllustration
		}
	];
</script>

<section
	aria-labelledby="core-capabilities"
	class="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8 lg:pb-24"
>
	<h2
		id="core-capabilities"
		class="border-t border-border pt-10 text-3xl font-bold text-text-heading lg:pt-14 lg:text-4xl"
	>
		{m.capabilities_core_heading()}
	</h2>
	<div class="mt-8 space-y-12 lg:mt-12 lg:space-y-18">
		{#each services as { label, title, description, Illustration }, index (title)}
			<article
				class="grid items-center gap-y-4 lg:grid-cols-2 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-16 xl:gap-x-24"
			>
				<div
					class="lg:row-start-2"
					class:lg:col-start-2={index !== 1}
					class:lg:col-start-1={index === 1}
				>
					<p class="mb-2 text-sm font-semibold tracking-wide text-text-accent">{label()}</p>
					<h3 class="text-2xl font-bold text-pretty text-text-heading lg:text-3xl">{title()}</h3>
				</div>
				<div
					class="illustration mx-auto w-full max-w-xl lg:row-span-4 lg:row-start-1"
					class:lg:col-start-1={index !== 1}
					class:lg:col-start-2={index === 1}
				>
					<Illustration />
				</div>
				<p
					class="leading-relaxed text-text-body lg:row-start-3 lg:text-lg"
					class:lg:col-start-2={index !== 1}
					class:lg:col-start-1={index === 1}
				>
					{description()}
				</p>
			</article>
		{/each}
	</div>
	<div class="mt-12 border-l-2 border-text-accent pl-4 lg:mt-16 lg:pl-5">
		<h3 class="text-lg font-semibold text-text-heading">{m.capabilities_boundaries_heading()}</h3>
		<p class="mt-2 max-w-3xl leading-relaxed text-text-body">{m.capabilities_boundaries()}</p>
	</div>
</section>

<style>
	.illustration {
		--illustration-outline: var(--color-text-accent);
		--illustration-detail: var(--color-brand);
		--illustration-guide: color-mix(in oklab, var(--color-text-accent) 55%, var(--color-bg-page));
		--illustration-field: var(--color-brand-subtle);
		--illustration-glass: color-mix(in oklab, var(--color-bg-page) 80%, var(--color-brand-muted));
		--illustration-fill: var(--color-brand-muted);
	}
</style>
