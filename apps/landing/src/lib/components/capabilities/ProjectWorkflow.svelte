<script lang="ts">
	import { FileCheck, FileSearch, MessagesSquare, PackageCheck } from '@lucide/svelte';
	import * as m from '$lib/paraglide/messages';

	const steps = [
		{
			Icon: MessagesSquare,
			title: m.capabilities_workflow_discuss_title,
			description: m.capabilities_workflow_discuss
		},
		{
			Icon: FileSearch,
			title: m.capabilities_workflow_review_title,
			description: m.capabilities_workflow_review
		},
		{
			Icon: FileCheck,
			title: m.capabilities_workflow_quote_title,
			description: m.capabilities_workflow_quote
		},
		{
			Icon: PackageCheck,
			title: m.capabilities_workflow_order_title,
			description: m.capabilities_workflow_order
		}
	];
</script>

<section
	aria-labelledby="project-workflow"
	class="bg-bg-accent py-14 lg:py-24"
>
	<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
		<h2
			id="project-workflow"
			class="text-3xl font-bold text-text-heading lg:text-4xl"
		>
			{m.capabilities_workflow_heading()}
		</h2>
		<p class="mt-4 max-w-3xl leading-relaxed text-text-body lg:text-lg">
			{m.capabilities_workflow_intro()}
		</p>
		<ol
			role="list"
			class="mt-8 grid gap-6 lg:mt-10 lg:grid-cols-4 lg:gap-8"
		>
			{#each steps as { Icon, title, description }, index (title)}
				<li class="relative grid grid-cols-[3rem_1fr] gap-x-4 lg:block">
					{#if index < steps.length - 1}
						<span
							aria-hidden="true"
							class="absolute top-6 -bottom-12 left-6 border-l border-current text-text-accent opacity-35 lg:inset-x-12 lg:-right-8 lg:bottom-auto lg:border-t lg:border-l-0"
						></span>
					{/if}
					<span
						class="relative grid size-12 place-items-center rounded-full bg-bg-page text-text-accent"
					>
						<Icon
							aria-hidden="true"
							class="size-5"
						/>
					</span>
					<div class="lg:mt-4">
						<span
							aria-hidden="true"
							class="text-sm font-semibold text-text-accent tabular-nums"
						>
							{String(index + 1).padStart(2, '0')}
						</span>
						<h3 class="mt-1 text-lg font-semibold text-text-heading">{title()}</h3>
						<p class="mt-1 leading-relaxed text-text-body">{description()}</p>
					</div>
				</li>
			{/each}
		</ol>
	</div>
</section>
