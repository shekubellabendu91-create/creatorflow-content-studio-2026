'use strict';

(function initCreatorFlowCloudLibrary() {
  const cloud = window.CreatorFlowCloud;
  if (!cloud) return;

  const section = document.createElement('section');
  section.className = 'pack-library cloud-library';
  section.innerHTML = `
    <div class="workspace-heading">
      <div><p class="eyebrow small">CLOUD LIBRARY</p><h3>Sync your content across devices</h3></div>
      <span class="workspace-tag">Optional account</span>
    </div>
    <p class="workspace-hint">Create an account or sign in to save content packs securely to your CreatorFlow cloud library. Your existing local packs remain on this device.</p>
    <div class="grid workspace-grid">
      <div><label for="cloud-email">Email</label><input id="cloud-email" type="email" autocomplete="email" maxlength="254" placeholder="you@example.com"></div>
      <div><label for="cloud-password">Password</label><input id="cloud-password" type="password" autocomplete="current-password" minlength="10" placeholder="At least 10 characters"></div>
    </div>
    <div class="library-controls cloud-controls">
      <button id="cloud-signup" type="button" class="library-button">Create account</button>
      <button id="cloud-signin" type="button" class="library-button primary-action">Sign in</button>
      <button id="cloud-signout" type="button" class="library-button" hidden>Sign out</button>
      <button id="cloud-refresh" type="button" class="library-button" hidden>Refresh cloud packs</button>
    </div>
    <div class="library-controls cloud-controls cloud-packs">
      <label class="sr-only" for="cloud-packs">Cloud saved content packs</label>
      <select id="cloud-packs" disabled><option value="">Sign in to view cloud packs</option></select>
      <button id="cloud-save" type="button" class="library-button primary-action" disabled>Save current pack to cloud</button>
      <button id="cloud-load" type="button" class="library-button" disabled>Load</button>
      <button id="cloud-delete" type="button" class="library-button" disabled>Delete</button>
    </div>
    <p id="cloud-status" class="workspace-hint" role="status" aria-live="polite">Cloud sync is optional. Generate content without an account as usual.</p>`;
  const localLibrary = document.querySelector('.pack-library:not(.cloud-library)');
  if (localLibrary) localLibrary.insertAdjacentElement('afterend', section);
  else document.getElementById('results')?.insertAdjacentElement('afterend', section);

  const byId = (id) => document.getElementById(id);
  const status = (message, isError = false) => {
    byId('cloud-status').textContent = message;
    byId('cloud-status').style.color = isError ? '#b42318' : '';
  };
  const email = () => byId('cloud-email').value.trim();
  const password = () => byId('cloud-password').value;
  const setSignedIn = (user) => {
    const signedIn = Boolean(user);
    byId('cloud-signup').hidden = signedIn;
    byId('cloud-signin').hidden = signedIn;
    byId('cloud-signout').hidden = !signedIn;
    byId('cloud-refresh').hidden = !signedIn;
    byId('cloud-email').disabled = signedIn;
    byId('cloud-password').disabled = signedIn;
    byId('cloud-packs').disabled = !signedIn;
    byId('cloud-save').disabled = !signedIn;
    byId('cloud-load').disabled = !signedIn;
    byId('cloud-delete').disabled = !signedIn;
  };

  // Reuse the saved cloud ID when saving an unchanged or edited loaded pack.
  // Clear it when a different pack is generated, loaded locally, or the user signs out.
  let currentCloudId = null;
  function currentPack() {
    const outputs = {};
    ['hook', 'script', 'caption', 'cta', 'hashtags'].forEach((key) => {
      outputs[key] = (byId(key)?.textContent || '').trim();
    });
    if (!outputs.hook || !outputs.script) return null;
    return {
      cloudId: currentCloudId || undefined,
      topic: byId('topic')?.value.trim() || '',
      platform: byId('platform')?.value || '',
      tone: byId('tone')?.value || '',
      brand: byId('brand-name')?.value.trim() || '',
      audience: byId('target-audience')?.value.trim() || '',
      outputs
    };
  }

  let cloudPacks = [];
  function renderPacks() {
    const select = byId('cloud-packs');
    select.replaceChildren(new Option('Choose a cloud pack', ''));
    cloudPacks.forEach((pack) => {
      const date = pack.updatedAt ? new Date(pack.updatedAt).toLocaleDateString() : '';
      select.add(new Option((pack.topic || 'Untitled') + (date ? ' · ' + date : ''), pack.cloudId));
    });
    byId('cloud-load').disabled = !cloudPacks.length;
    byId('cloud-delete').disabled = !cloudPacks.length;
  }

  async function refresh() {
    cloudPacks = await cloud.listPacks();
    renderPacks();
    status(cloudPacks.length + ' cloud pack(s) available. Your local library is unchanged.');
  }

  async function run(action) {
    try {
      status('Please wait…');
      await action();
    } catch (error) {
      status(error?.message || 'Cloud operation failed. Please try again.', true);
    }
  }

  byId('cloud-signup').addEventListener('click', () => run(async () => {
    const result = await cloud.signUp(email(), password());
    if (result.user && !result.session) {
      status('Account created. Check your email for the confirmation link, then sign in.');
      return;
    }
    setSignedIn(result.user);
    await refresh();
  }));

  byId('cloud-signin').addEventListener('click', () => run(async () => {
    const result = await cloud.signIn(email(), password());
    currentCloudId = null;
    setSignedIn(result.user);
    await refresh();
  }));

  byId('cloud-signout').addEventListener('click', () => run(async () => {
    await cloud.signOut();
    cloudPacks = [];
    currentCloudId = null;
    renderPacks();
    setSignedIn(null);
    status('Signed out. Your local content library is still available.');
  }));

  byId('cloud-refresh').addEventListener('click', () => run(refresh));

  byId('cloud-save').addEventListener('click', () => run(async () => {
    const pack = currentPack();
    if (!pack) throw new Error('Generate or load a content pack before saving it to the cloud.');
    const saved = await cloud.savePack(pack);
    currentCloudId = saved.id;
    await refresh();
    status('Content pack saved to your cloud library.');
  }));

  byId('cloud-load').addEventListener('click', () => run(async () => {
    const pack = cloudPacks.find((item) => item.cloudId === byId('cloud-packs').value);
    if (!pack) throw new Error('Choose a cloud pack first.');
    currentCloudId = pack.cloudId;
    byId('topic').value = pack.topic;
    byId('platform').value = pack.platform;
    byId('tone').value = pack.tone;
    if (byId('brand-name')) byId('brand-name').value = pack.brand || '';
    if (byId('target-audience')) byId('target-audience').value = pack.audience || '';
    Object.entries(pack.outputs).forEach(([key, value]) => {
      if (byId(key)) byId(key).textContent = value;
    });
    byId('results').hidden = false;
    if (byId('regenerate')) byId('regenerate').hidden = false;
    window.dispatchEvent(new CustomEvent('creatorflow:content-generated', { detail: { topic: pack.topic, platform: pack.platform, tone: pack.tone, content: pack.outputs, source: 'cloud-library' } }));
    status('Cloud content pack loaded.');
  }));

  byId('cloud-delete').addEventListener('click', () => run(async () => {
    const id = byId('cloud-packs').value;
    if (!id) throw new Error('Choose a cloud pack first.');
    if (!window.confirm('Delete this cloud content pack? This cannot be undone.')) return;
    await cloud.deletePack(id);
    if (currentCloudId === id) currentCloudId = null;
    await refresh();
  }));

  // A newly generated pack must not overwrite the previously loaded cloud record.
  ['generate', 'regenerate', 'generate-ai'].forEach((id) => {
    byId(id)?.addEventListener('click', () => { currentCloudId = null; });
  });
  byId('load-pack')?.addEventListener('click', () => { currentCloudId = null; });

  cloud.currentUser().then((user) => {
    setSignedIn(user);
    if (user) return refresh();
  }).catch((error) => status(error?.message || 'Could not check cloud sign-in status.', true));
})();
