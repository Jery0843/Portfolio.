<script lang="ts">
    import { page } from '$app/state';
    import { beforeNavigate } from '$app/navigation';
    let { links }: { links: { href: string; label: string }[] } = $props();
    let open = $state(false);
    // Close at once, so the menu does not sit on top of the page transition.
    beforeNavigate(() => { open = false; });
</script>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape') open = false; }} />
<header class="bar" class:open>
    <a class="mark" href="/" aria-label="0xJerry, home">0xJerry</a>
    <button class="menu" aria-expanded={open} aria-controls="site-nav" onclick={() => (open = !open)}>{open ? 'Close' : 'Menu'}</button>
    <nav id="site-nav" aria-label="Main">
        {#each links as link}<a href={link.href} aria-current={page.url.pathname === link.href ? 'page' : undefined}>{link.label}</a>{/each}
    </nav>
</header>
