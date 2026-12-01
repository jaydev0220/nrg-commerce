<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';
	import CapabilitiesIntro from '$lib/components/capabilities/CapabilitiesIntro.svelte';
	import CoreCapabilities from '$lib/components/capabilities/CoreCapabilities.svelte';
	import ProjectWorkflow from '$lib/components/capabilities/ProjectWorkflow.svelte';
	import ProjectBrief from '$lib/components/capabilities/ProjectBrief.svelte';
	import CapabilitiesCTA from '$lib/components/capabilities/CapabilitiesCTA.svelte';
	import * as m from '$lib/paraglide/messages';
</script>

<PageHeader
	breadcrumb={m.breadcrumb_capabilities()}
	title={m.capabilities_page_title()}
/>
<div class="bg-bg-page">
	<CapabilitiesIntro />
	<CoreCapabilities />
	<ProjectWorkflow />
	<ProjectBrief />
	<CapabilitiesCTA />
</div>
