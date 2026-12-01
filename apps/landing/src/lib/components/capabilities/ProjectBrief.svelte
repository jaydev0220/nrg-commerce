<script lang="ts">
	import { Boxes, ClipboardCheck, FlaskConical, Ruler, Truck } from '@lucide/svelte';
	import * as m from '$lib/paraglide/messages';

	const items = [
		{
			Icon: FlaskConical,
			title: m.capabilities_brief_product_title,
			description: m.capabilities_brief_product
		},
		{
			Icon: Ruler,
			title: m.capabilities_brief_specification_title,
			description: m.capabilities_brief_specification
		},
		{
			Icon: Boxes,
			title: m.capabilities_brief_quantity_title,
			description: m.capabilities_brief_quantity
		},
		{
			Icon: Truck,
			title: m.capabilities_brief_destination_title,
			description: m.capabilities_brief_destination
		},
		{
			Icon: ClipboardCheck,
			title: m.capabilities_brief_application_title,
			description: m.capabilities_brief_application
		}
	];
</script>

<section
	aria-labelledby="project-brief"
	class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-24"
>
	<h2
		id="project-brief"
		class="text-3xl font-bold text-text-heading lg:text-4xl"
	>
		{m.capabilities_brief_heading()}
	</h2>
	<p class="mt-4 max-w-3xl leading-relaxed text-text-body lg:text-lg">
		{m.capabilities_brief_intro()}
	</p>
	<ul
		role="list"
		class="mt-8 grid max-w-5xl gap-x-12 gap-y-7 md:grid-cols-2"
	>
		{#each items as { Icon, title, description } (title)}
			<li class="flex items-start gap-4">
				<Icon
					aria-hidden="true"
					class="mt-0.5 size-6 shrink-0 text-text-accent"
				/>
				<div>
					<h3 class="text-lg font-semibold text-text-heading">{title()}</h3>
					<p class="mt-1 leading-relaxed text-text-body">{description()}</p>
				</div>
			</li>
		{/each}
	</ul>
	<p class="mt-8 max-w-3xl border-t border-border pt-5 leading-relaxed text-text-body">
		{m.capabilities_brief_note()}
	</p>
</section>
