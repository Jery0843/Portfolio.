<script lang="ts">
    import SEO from '$lib/components/SEO.svelte';
    import BreadcrumbSchema from '$lib/components/BreadcrumbSchema.svelte';
    import { educations } from '$lib/content/education';
</script>

<SEO
    title="Education & Academic Journey - Jerome Andrew K"
    description="Academic background and qualifications of Jerome Andrew K including MTech Cyber Security, MSc Computer Science, BSc Computer Science, and CEH certification."
    keywords="education, academic, MTech Cyber Security, IIIT SriCity, MSc Computer Science, Loyola College, Jerome Andrew K, cybersecurity education"
    canonical="https://jerome.co.in/education"
    datePublished="2024-01-01"
    dateModified="2026-10-09"

/>
<BreadcrumbSchema pageName="Education" pageUrl="/education" />

<section class="climb" data-shot="mountain">
    <div>
        <h1>Education</h1>
        <p>Knowledge acquired through formal education and certifications.</p>
    </div>
    <ol>{#each educations.toReversed() as edu, i}<li><a href={`#stage-${educations.length - 1 - i}`}><b>{edu.duration.match(/\d{4}/)?.[0]}</b>{edu.level}</a></li>{/each}</ol>
</section>

{#each educations as edu, i}
    <article class="camp" data-shot={`camp${i}`}>
        <div class="camp-text">
            <span class="camp-stop" id={`stage-${i}`}></span>
            <header>
                <p class="when">{edu.duration}</p>
                <h2>{edu.degree}</h2>
                <p class="lede">{edu.institution}, {edu.location}</p>
                <p class="facts">{edu.level}. {edu.grade}{edu.grade === edu.status ? '' : `, ${edu.status.toLowerCase()}`}.</p>
            </header>
            <div class="camp-facts">
                <p>{edu.description}</p>
                <div><h3>Core subjects</h3><p>{edu.subjects.join(', ')}</p></div>
                <div><h3>Skills acquired</h3><p>{edu.skills.join(', ')}</p></div>
                <div><h3>Key achievements</h3><ul class="points">{#each edu.achievements as line}<li>{line}</li>{/each}</ul></div>
            </div>
        </div>
    </article>
{/each}
