<script lang="ts">
    import SEO from '$lib/components/SEO.svelte';
    import BreadcrumbSchema from '$lib/components/BreadcrumbSchema.svelte';
    import ProfilePageSchema from '$lib/components/ProfilePageSchema.svelte';
    import { personalInfo, skills, achievements } from '$lib/content/about';
    const stories = [
    { title: 'Lab Explorer', text: 'Half my time goes into hacking labs, diving deep into vulnerabilities and mastering new attack vectors.' },
    { title: 'Linux Reviver', text: "The other half into reviving my Linux after I 'accidentally' destroy it while experimenting." },
    { title: 'Learning Philosophy', text: "That's how I learn, grow, and keep the cybersecurity game entertaining. Every broken system teaches me something new." }
];
</script>

<SEO
    title="About Jerome Andrew K - Cybersecurity Expert Profile"
    description="Learn about Jerome Andrew K's background, expertise in cybersecurity, ethical hacking, penetration testing, and achievements. TryHackMe Legend, HackTheBox Pro Hacker, ML Research."
    keywords="about Jerome Andrew K, cybersecurity profile, ethical hacker bio, penetration tester profile, security researcher, TryHackMe Legend"
    canonical="https://jerome.co.in/about"
    datePublished="2024-01-01"
    dateModified="2026-10-09"

/>
<BreadcrumbSchema pageName="About" pageUrl="/about" />
<ProfilePageSchema />

<section class="essay first" data-shot="portrait" data-side="left">
    <div>
        <h1>Who am I?</h1>
        <p class="lede">Transforming cybersecurity challenges into innovative solutions.</p>
    </div>
</section>

<section class="essay right" data-shot="close" data-side="right">
    <div>
        <h2>{personalInfo.name}</h2>
        <p class="lede">{personalInfo.title}</p>
        <p>{personalInfo.location}. {personalInfo.status}.</p>
        <p><a href={`mailto:${personalInfo.email}`}>{personalInfo.email}</a></p>
    </div>
</section>

<section class="essay" data-shot="lock" data-side="left">
    <div class="stories">{#each stories as story}<h2>{story.title}</h2><p>{story.text}</p>{/each}</div>
</section>

<section class="quote" data-shot="storm">
    <blockquote>
        <p>"Every broken system is a lesson, every exploit is a discovery, and every rebuild makes me stronger."</p>
        <cite>My journey in cybersecurity</cite>
    </blockquote>
</section>

<section class="essay right" data-shot="bars" data-side="right">
    <div>
        <h2>Expertise</h2>
        <ul class="expertise">{#each skills as skill}<li><b>{skill.level}</b><span>{skill.name}<small>{skill.category}</small></span></li>{/each}</ul>
    </div>
</section>

<section class="essay" data-shot="name" data-side="left">
    <div>
        <h2>Achievements</h2>
        <dl class="feats">{#each achievements as item}<dt>{#if item.url}<a href={item.url} target="_blank" rel="noreferrer">{item.title}</a>{:else}{item.title}{/if}</dt><dd>{item.description}<small>{item.date}</small></dd>{/each}</dl>
    </div>
</section>

<section class="signoff" data-shot="again">
    <h2>Ready to build something amazing?</h2>
    <p>Let's collaborate on innovative cybersecurity solutions.</p>
    <div class="row"><a class="btn solid-btn" href="/contact">Get in touch</a><a class="btn" href="https://xw2f7-my.sharepoint.com/:b:/g/personal/jerry_xw2f7_onmicrosoft_com/Ee3C3TnIxjhMrb2rLEX1koMBMfy7yixqd9EyPxRSKJMNuw?e=Un7NOm" target="_blank" rel="noreferrer">Download resume</a></div>
</section>
