<script lang="ts">
    import SEO from '$lib/components/SEO.svelte';
    import BreadcrumbSchema from '$lib/components/BreadcrumbSchema.svelte';
    import { categories, skills } from '$lib/content/skills';
    import { board } from '$lib/world/state.svelte';
    let shown = $derived(categories.slice(1).filter((c) => board.skillGroup === 'All' || c.name === board.skillGroup));
    let picked = $derived(skills[board.skill]);
    function filter(name: string) {
        board.skillGroup = name;
        if (name !== 'All') board.skill = skills.findIndex((s) => s.category === name);
    }
    $effect(() => () => { board.skillGroup = 'All'; board.skill = 0; });
</script>

<SEO
    title="Technical Skills Matrix - Jerome Andrew K"
    description="Comprehensive technical skills of Jerome Andrew K including offensive security, web development, AI/ML, and cloud infrastructure."
    keywords="skills, technical skills, penetration testing, web development, Python, cybersecurity, Jerome Andrew K"
    canonical="https://jerome.co.in/skills"
    datePublished="2024-01-01"
    dateModified="2026-10-09"

/>
<BreadcrumbSchema pageName="Skills" pageUrl="/skills" />

<section class="keys" data-shot="keyboard">
    <div class="keys-top">
        <h1>Skills</h1>
        <div class="filters" role="group" aria-label="Skill categories">{#each categories as c}<button aria-pressed={board.skillGroup === c.name} onclick={() => filter(c.name)}>{c.name}</button>{/each}</div>
    </div>
    <div class="readout" aria-live="polite">
        <h2>{picked.name}</h2>
        <p>{picked.description}<small>{picked.category}. Press any key to change skill.</small></p>
        <b>{picked.level}%</b>
    </div>
</section>

<section class="desk" data-shot="desk" data-side="right">
    <div class="solid">
        {#each shown as group (group.name)}
            <h2>{group.name}</h2>
            <ul>{#each skills.filter((s) => s.category === group.name) as skill}<li style:--v={skill.level / 100}><b>{skill.name}</b><em>{skill.level}%</em><span>{skill.description}</span></li>{/each}</ul>
        {/each}
    </div>
</section>
