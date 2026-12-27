<script lang="ts">
    import { page } from '$app/state';
    import SEO from '$lib/components/SEO.svelte';
</script>

<SEO title={`${page.status} — Jerome Andrew K`} description="This page could not be loaded. Return to Jerome Andrew K’s portfolio." noindex />
<section class="closing" data-shot="top">
    <h1>{page.status === 404 ? 'Page not found' : 'Something went wrong'}</h1>
    <p>{page.status === 404 ? 'There is nothing at this address.' : 'Please try again in a moment.'}</p>
    <div class="row"><a class="btn solid-btn" href="/">Back to home</a></div>
</section>
