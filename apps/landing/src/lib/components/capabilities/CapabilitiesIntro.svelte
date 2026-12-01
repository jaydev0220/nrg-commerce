<script lang="ts">
	import * as m from '$lib/paraglide/messages';
</script>

<section
	aria-labelledby="capabilities-intro"
	class="mx-auto max-w-7xl px-4 pt-14 pb-12 sm:px-6 lg:px-8 lg:pt-24 lg:pb-16"
>
	<h2
		id="capabilities-intro"
		class="max-w-3xl text-3xl font-bold text-text-heading lg:text-4xl"
	>
		{m.capabilities_intro_heading()}
	</h2>
	<div class="mt-5 max-w-3xl space-y-3 text-base leading-relaxed text-text-body lg:text-lg">
		<p>{m.capabilities_intro()}</p>
		<p>{m.capabilities_intro_followup()}</p>
	</div>
</section>
