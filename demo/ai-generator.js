'use strict';

(function initCreatorFlowAI() {
  const byId = (id) => document.getElementById(id);
  const topic = byId('topic');
  const platform = byId('platform');
  const tone = byId('tone');
  const generate = byId('generate');
  const results = byId('results');
  if (!topic || !platform || !tone || !generate || !results) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'generate-ai';
  button.className = 'ai-generate-button';
  button.textContent = '✦ Generate detailed AI pack';
  button.setAttribute('aria-describedby', 'ai-generation-status');
  generate.insertAdjacentElement('afterend', button);

  const status = document.createElement('p');
  status.id = 'ai-generation-status';
  status.className = 'ai-generation-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  button.insertAdjacentElement('afterend', status);

  function validatePack(pack) {
    const fields = ['hook', 'script', 'caption', 'cta', 'hashtags'];
    if (!pack || typeof pack !== 'object' || fields.some((field) => typeof pack[field] !== 'string' || !pack[field].trim())) {
      throw new Error('The AI response was incomplete. Please try again.');
    }
    const words = (value) => value.trim().split(/\s+/).filter(Boolean).length;
    const hashtagCount = (pack.hashtags.match(/#[\p{L}\p{N}_]+/gu) || []).length;
    if (words(pack.script) < 170 || words(pack.caption) < 35 || hashtagCount < 8) {
      throw new Error('The AI returned a short content pack. Please try again; the standard generator is still available.');
    }
    return pack;
  }

  button.addEventListener('click', async () => {
    const cleanTopic = topic.value.trim();
    if (!cleanTopic) {
      status.textContent = 'Enter a topic first.';
      topic.focus();
      return;
    }
    const originalLabel = button.textContent;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    button.disabled = true;
    button.textContent = 'Creating your detailed AI pack…';
    status.textContent = 'Building a full voiceover, filming plan, caption and hashtags. This can take up to 45 seconds.';
    const payload = {
      topic: cleanTopic.slice(0, 200),
      platform: platform.value,
      tone: tone.value,
      brand: (byId('brand-name')?.value || '').trim(),
      audience: (byId('target-audience')?.value || '').trim()
    };
    try {
      const result = await fetch('https://creatorflow-ai.shekubellabendu91.workers.dev', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const data = await result.json().catch(() => ({}));
      if (!result.ok) throw new Error(data.error || 'The AI service is temporarily unavailable.');
      const pack = validatePack(data.pack);
      window.dispatchEvent(new CustomEvent('creatorflow:content-generated', { detail: { topic: cleanTopic.slice(0, 200), platform: platform.value, tone: tone.value, content: pack, source: 'ai' } }));
      // Validate every field before replacing the currently visible pack.
      ['hook', 'script', 'caption', 'cta', 'hashtags'].forEach((id) => {
        byId(id).textContent = pack[id];
      });
      results.hidden = false;
      const regenerate = byId('regenerate');
      if (regenerate) regenerate.hidden = false;
      const metrics = data.quality;
      status.textContent = metrics
        ? 'Detailed AI pack created (' + metrics.scriptWords + ' script words, ' + metrics.hashtagCount + ' hashtags). Save it or download it below.'
        : 'Detailed AI pack created. Save it or download it below.';
      results.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    } catch (error) {
      status.textContent = error.name === 'AbortError'
        ? 'The AI request took too long. Please try again or use the standard generator.'
        : (error.message || 'AI generation is temporarily unavailable. Try the standard generator below.');
    } finally {
      clearTimeout(timeout);
      button.disabled = false;
      button.textContent = originalLabel;
    }
  });
})();
