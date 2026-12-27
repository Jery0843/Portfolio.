<script lang="ts">
    // Every field of a project or CTF, in reading order.
    import type { Project } from '$lib/portfolio';
    let { item }: { item: Project } = $props();
</script>

<h4>What I achieved</h4>
<ul class="points">{#each item.achievements as line}<li>{line}</li>{/each}</ul>
<div class="pair">
    <div><h4>Technologies</h4><p>{item.technologies.join(', ')}</p></div>
    <div><h4>Skills developed</h4><p>{item.skills.join(', ')}</p></div>
</div>
<h4>Impact</h4>
<p>{item.impact}</p>
