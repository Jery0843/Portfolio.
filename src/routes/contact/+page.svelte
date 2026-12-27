<script lang="ts">
    import SEO from '$lib/components/SEO.svelte';
    import BreadcrumbSchema from '$lib/components/BreadcrumbSchema.svelte';
    import ContactPageSchema from '$lib/components/ContactPageSchema.svelte';
    import { contacts } from '$lib/content/contact';
    import { board } from '$lib/world/state.svelte';
    let formData = $state({ name: '', email: '', subject: '', message: '' });
    let sending = $state(false);
    let status = $state('');
    let error = $state('');
    let messageId = $state('');
    let active = $state<keyof typeof formData>('name');
    async function submit(event: SubmitEvent) {
        event.preventDefault();
        if (sending) return;
        const form = event.currentTarget as HTMLFormElement;
        if (!form.reportValidity()) return;
        if (Object.values(formData).some(value => !value.trim())) { error = 'Please complete every field.'; status = 'error'; return; }
        sending = true; status = 'sending'; error = ''; messageId = '';
        try {
            const response = await fetch('/api/send-email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
            const result = await response.json();
            if (!response.ok) throw new Error(response.status === 429 ? 'Rate limit exceeded. Please wait before sending another message.' : result.error || 'Failed to send message');
            status = 'success'; messageId = result.messageId || ''; formData = { name: '', email: '', subject: '', message: '' };
        } catch (cause) { status = 'error'; error = cause instanceof Error ? cause.message : 'Failed to send message. Please try again.'; }
        finally { sending = false; }
    }
    // The cipher cylinder spells the field being typed in; its reading window lights up as fields are completed.
    $effect(() => { board.text = formData[active]; board.sending = sending; });
    const focus = (event: FocusEvent) => { const name = (event.target as HTMLInputElement).name; if (name in formData) active = name as keyof typeof formData; };
    $effect(() => { board.filled = [formData.name.trim() !== '', /^\S+@\S+\.\S+$/.test(formData.email.trim()), formData.subject.trim() !== '', formData.message.trim() !== ''].map((v) => v || status === 'success'); board.sent = status === 'success' ? 1 : 0; });
    $effect(() => () => { board.filled = [false, false, false, false]; board.text = ''; board.sending = false; board.sent = 0; });
</script>

<SEO
    title="Contact Jerome Andrew K - Get In Touch | Cybersecurity Consultant"
    description="Contact Jerome Andrew K for cybersecurity consulting, penetration testing services, collaboration opportunities, or professional inquiries. Available via email, LinkedIn, and social platforms."
    keywords="contact Jerome Andrew K, cybersecurity consultant contact, penetration tester hire, security researcher contact, collaboration inquiry"
    canonical="https://jerome.co.in/contact"
    datePublished="2024-01-01"
    dateModified="2026-10-09"

/>
<BreadcrumbSchema pageName="Contact" pageUrl="/contact" />
<ContactPageSchema />

<section class="cipher" data-shot="cipher">
    <div class="cipher-side">
        <h1>Contact</h1>
        <ul class="channels">
            {#each contacts.email as c}<li><a href={c.isLink ? c.address : `mailto:${c.address}`} target={c.isLink ? '_blank' : undefined} rel="noreferrer">{c.isLink ? c.platform : c.address}</a></li>{/each}
            {#each contacts.social as c}<li><a href={c.url} target="_blank" rel="noreferrer">{c.platform === 'Github' ? 'GitHub' : c.platform}</a></li>{/each}
        </ul>
    </div>
    <form onsubmit={submit} onfocusin={focus}>
        <label>Name<input name="name" autocomplete="name" required maxlength="100" bind:value={formData.name} /></label>
        <label>Email<input name="email" type="email" autocomplete="email" required maxlength="254" bind:value={formData.email} /></label>
        <label>Subject<input name="subject" required maxlength="200" bind:value={formData.subject} /></label>
        <label class="wide">Message<textarea name="message" required maxlength="1000" rows="3" bind:value={formData.message}></textarea></label>
        <div class="wide send">
            <button class="btn solid-btn" type="submit" disabled={sending}>{sending ? 'Sending' : 'Send message'}</button>
            <p class="status" class:error={status === 'error'} role="status" aria-live="polite">{#if status === 'success'}Message sent.{messageId ? ` Message ID: ${messageId}` : ''}{:else if status === 'error'}{error}{/if}</p>
        </div>
    </form>
</section>
