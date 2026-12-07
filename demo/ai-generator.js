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
  button.textContent = '✦ Generate with AI';
  button.setAttribute('aria-describedby', 'ai-generation-status');
  generate.insertAdjacentElement('afterend', button);

  const status = document.createElement('p');
  status.id = 'ai-generation-status';
  status.className = 'ai-generation-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  button.insertAdjacentElement('afterend', status);

  button.addEventListener('click', async () => {
    const cleanTopic = topic.value.trim();
    if (!cleanTopic) {
      status.textContent = 'Enter a topic first.';
      topic.focus();
      return;
    }
    const originalLabel = button.textContent;
    button.disabled = true;
    button.textContent = 'Creating your AI content…';
    status.textContent = 'Generating an original content pack. This may take a few seconds.';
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
        body: JSON.stringify(payload)
      });
      const data = await result.json();
      if (!result.ok) throw new Error(data.error || 'AI generation failed.');
      const pack = data.pack;
      ['hook', 'script', 'caption', 'cta', 'hashtags'].forEach((id) => {
        if (typeof pack[id] !== 'string') throw new Error('The AI response was incomplete. Please try again.');
        byId(id).textContent = pack[id];
      });
      results.hidden = false;
      const regenerate = byId('regenerate');
      if (regenerate) regenerate.hidden = false;
      status.textContent = 'AI content pack created. You can save it in your content library or download it.';
      results.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    } catch (error) {
      status.textContent = error.message || 'AI generation is temporarily unavailable. Try the standard generator below.';
    } finally {
      button.disabled = false;
      button.textContent = originalLabel;
    }
  });
})();
