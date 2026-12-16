'use strict';

(function initCreatorFlowValueTools() {
  const STORAGE_KEY = 'creatorflow.savedPacks.v1';
  const ids = ['hook', 'script', 'caption', 'cta', 'hashtags'];
  const byId = (id) => document.getElementById(id);
  const topic = byId('topic');
  const platform = byId('platform');
  const tone = byId('tone');
  const generate = byId('generate');
  const regenerate = byId('regenerate');
  const results = byId('results');
  if (!topic || !platform || !tone || !generate || !results) return;

  const fields = document.createElement('section');
  fields.className = 'brand-workspace';
  fields.innerHTML = `
    <div class="workspace-heading">
      <div><p class="eyebrow small">BRAND WORKSPACE</p><h3>Personalize your content brief</h3></div>
      <span class="workspace-tag">Saved on this device</span>
    </div>
    <div class="grid workspace-grid">
      <div><label for="brand-name">Brand or business name <span class="optional">(optional)</span></label><input id="brand-name" maxlength="60" placeholder="e.g. Bella Digital Hub"></div>
      <div><label for="target-audience">Target audience <span class="optional">(optional)</span></label><input id="target-audience" maxlength="100" placeholder="e.g. small business owners"></div>
    </div>
    <p class="workspace-hint">Your brand details are included in saved and downloaded briefs. They stay in this browser and are not uploaded.</p>`;
  byId('generate').parentNode.insertBefore(fields, generate);

  const library = document.createElement('section');
  library.className = 'pack-library';
  library.innerHTML = `
    <div class="workspace-heading">
      <div><p class="eyebrow small">YOUR CONTENT LIBRARY</p><h3>Keep useful content packs</h3></div>
      <span id="pack-count" class="workspace-tag">0 saved</span>
    </div>
    <div class="library-controls">
      <label class="sr-only" for="saved-packs">Saved content packs</label>
      <select id="saved-packs"><option value="">Choose a saved pack</option></select>
      <button id="load-pack" type="button" class="library-button">Load pack</button>
      <button id="save-pack" type="button" class="library-button primary-action">Save this pack</button>
      <button id="download-pack" type="button" class="library-button">Download .txt</button>
    </div>
    <p id="library-status" class="workspace-hint" role="status" aria-live="polite">Save up to 30 packs in this browser for reuse.</p>`;
  results.insertAdjacentElement('afterend', library);

  const readPacks = () => {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(value) ? value.filter((item) => item && typeof item === 'object') : [];
    } catch {
      return [];
    }
  };

  const writePacks = (packs) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(packs.slice(0, 30)));
      return true;
    } catch {
      return false;
    }
  };

  const getCurrentPack = () => {
    const outputs = {};
    ids.forEach((id) => { outputs[id] = (byId(id)?.textContent || '').trim(); });
    if (!outputs.hook || !outputs.script) return null;
    return {
      id: `pack-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      topic: topic.value.trim(),
      platform: platform.value,
      tone: tone.value,
      brand: (byId('brand-name')?.value || '').trim(),
      audience: (byId('target-audience')?.value || '').trim(),
      createdAt: new Date().toISOString(),
      outputs
    };
  };

  const refreshLibrary = (selectedId = '') => {
    const select = byId('saved-packs');
    const packs = readPacks();
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Choose a saved pack';
    select.replaceChildren(placeholder);
    packs.forEach((pack) => {
      const date = new Date(pack.createdAt);
      const labelDate = Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString();
      const option = document.createElement('option');
      option.value = pack.id;
      option.textContent = `${pack.topic || 'Untitled'} · ${labelDate}`;
      select.add(option);
    });
    select.value = selectedId;
    byId('pack-count').textContent = `${packs.length} saved`;
  };

  const status = (message) => { byId('library-status').textContent = message; };

  const saveCurrent = () => {
    if (results.hidden) {
      status('Generate a content pack before saving it.');
      return;
    }
    const pack = getCurrentPack();
    if (!pack) {
      status('There is no generated content to save yet.');
      return;
    }
    const packs = readPacks().filter((item) => item.topic !== pack.topic || item.outputs.hook !== pack.outputs.hook);
    packs.unshift(pack);
    if (!writePacks(packs)) {
      status('Browser storage is unavailable. Check your device storage settings.');
      return;
    }
    refreshLibrary(pack.id);
    status('Content pack saved on this device.');
  };

  const loadSelected = () => {
    const selectedId = byId('saved-packs').value;
    const pack = readPacks().find((item) => item.id === selectedId);
    if (!pack) {
      status('Choose a saved pack first.');
      return;
    }
    topic.value = pack.topic || '';
    platform.value = pack.platform || 'tiktok';
    tone.value = pack.tone || 'friendly';
    byId('brand-name').value = pack.brand || '';
    byId('target-audience').value = pack.audience || '';
    ids.forEach((id) => { byId(id).textContent = pack.outputs?.[id] || ''; });
    results.hidden = false;
    if (regenerate) regenerate.hidden = false;
    window.dispatchEvent(new CustomEvent('creatorflow:content-generated', { detail: { topic: pack.topic || '', platform: platform.value, tone: tone.value, content: pack.outputs, source: 'local-library' } }));
    const count = byId('character-count');
    if (count) count.textContent = `${topic.value.length}/200 characters`;
    status('Saved content pack loaded. You can edit the brief and generate another version.');
    results.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  const downloadCurrent = () => {
    const pack = getCurrentPack();
    if (!pack) {
      status('Generate or load a content pack before downloading.');
      return;
    }
    const lines = [
      'CREATORFLOW STUDIO — CONTENT PACK',
      `Topic: ${pack.topic}`,
      `Platform: ${pack.platform}`,
      `Writing style: ${pack.tone}`,
      `Brand: ${pack.brand || 'Not specified'}`,
      `Target audience: ${pack.audience || 'Not specified'}`,
      `Created: ${pack.createdAt}`,
      '',
      ...ids.flatMap((id) => [id.toUpperCase(), pack.outputs[id], ''])
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `creatorflow-${(pack.topic || 'content-pack').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'content-pack'}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    status('Your text content pack has been downloaded.');
  };

  byId('save-pack').addEventListener('click', saveCurrent);
  byId('load-pack').addEventListener('click', loadSelected);
  byId('download-pack').addEventListener('click', downloadCurrent);
  refreshLibrary();

  // Persist brand brief fields locally, without sending them to a server.
  try {
    const savedBrief = JSON.parse(localStorage.getItem('creatorflow.brandBrief.v1') || '{}');
    byId('brand-name').value = savedBrief.brand || '';
    byId('target-audience').value = savedBrief.audience || '';
  } catch { /* Ignore malformed or unavailable local storage. */ }
  const saveBrief = () => {
    try {
      localStorage.setItem('creatorflow.brandBrief.v1', JSON.stringify({
        brand: byId('brand-name').value,
        audience: byId('target-audience').value
      }));
    } catch { /* The content generator still works if storage is unavailable. */ }
  };
  byId('brand-name').addEventListener('change', saveBrief);
  byId('target-audience').addEventListener('change', saveBrief);
})();