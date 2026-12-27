<script lang="ts">
    import { onMount } from 'svelte';
    import { afterNavigate } from '$app/navigation';
    import { skills } from '$lib/content/skills';
    import { skills as aboutSkills } from '$lib/content/about';
    import { certificates } from '$lib/content/certificates';
    import { builds, featured } from '$lib/portfolio';
    import { board, scene } from '$lib/world/state.svelte';

    type World = { go(name: string): Promise<void>; pause(v: boolean): void; poke(ms?: number): void; stats(): object; destroy(): void };
    let { name }: { name: string } = $props();
    let canvas: HTMLCanvasElement;
    let world = $state<World>();
    let failed = $state(false);
    let paused = $state(false);
    let calm = $state(false);
    let waiting = $state(false);
    let resumed = false; // the visitor asked for motion, so never switch it off for them again
    const show = () => {
        document.documentElement.style.cursor = '';
        if (failed) scene.shown = name; // the still picture is already there
        const wanted = name;
        world?.go(wanted)
            .then(() => { if (world && (world.stats() as { set: string }).set === wanted) scene.shown = wanted; })
            .catch(() => { failed = true; scene.shown = wanted; });
    };

    onMount(() => {
        let gone = false;
        calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        // Slow connection or device: show the still picture while the scene is prepared.
        const wait = setTimeout(() => { waiting = !world; }, 1200);
        import('$lib/world/world.js')
            .then(({ createWorld }) => createWorld(canvas, {
                still: calm,
                board,
                covered: () => scene.covered,
                onShow: (shown: string) => { scene.shown = shown; },
                onTired: () => { if (!resumed) paused = true; },
                data: { chips: featured.map((p) => p.title), screens: builds.map((p) => p.title), skills, certificates, aboutLevels: aboutSkills.map((s) => s.level), portrait: '/profile.webp' }
            }))
            .then((made) => { if (gone) made.destroy(); else { world = made; if (import.meta.env.DEV) (window as unknown as { __world: World }).__world = made; show(); } })
            .catch((error) => { console.warn('3D scene unavailable, showing the still image instead.', error); failed = true; scene.shown = name; });
        return () => { gone = true; clearTimeout(wait); world?.destroy(); };
    });
    afterNavigate(show);
    $effect(() => world?.pause(paused));
    $effect(() => { $state.snapshot(board); world?.poke(2600); });
</script>

<div class="world" class:failed class:waiting style:--still={`url(/stills/${name}.webp)`} aria-hidden="true"><canvas bind:this={canvas}></canvas></div>
{#if world && !calm && !failed}<button class="motion" onclick={() => { paused = !paused; resumed = !paused; }}>{paused ? 'Play motion' : 'Pause motion'}</button>{/if}
