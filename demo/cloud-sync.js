'use strict';

// Supabase adapter for CreatorFlow's static browser app.
// Expects the official Supabase JS v2 browser bundle to expose window.supabase.
// It is intentionally inactive until demo/supabase-config.js is populated.
(function initCreatorFlowCloud() {
  const config = window.CREATORFLOW_SUPABASE_CONFIG || {};
  let client = null;

  const isConfigured = () => (
    typeof config.url === 'string' &&
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.url) &&
    typeof config.publishableKey === 'string' &&
    config.publishableKey.startsWith('sb_publishable_')
  );

  function getClient() {
    if (!isConfigured()) {
      throw new Error('Cloud sync has not been configured yet. Your local content library remains available.');
    }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      throw new Error('The cloud service library did not load. Please refresh and try again.');
    }
    if (!client) {
      client = window.supabase.createClient(config.url, config.publishableKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });
    }
    return client;
  }

  function validatePack(pack) {
    const required = ['hook', 'script', 'caption', 'cta', 'hashtags'];
    if (!pack || typeof pack !== 'object') throw new TypeError('A content pack is required.');
    if (typeof pack.topic !== 'string' || !pack.topic.trim() || pack.topic.length > 200) {
      throw new TypeError('The content topic is invalid.');
    }
    if (!['tiktok', 'instagram', 'youtube', 'facebook'].includes(pack.platform)) {
      throw new TypeError('The selected platform is invalid.');
    }
    if (!['bold', 'friendly', 'educational', 'motivational'].includes(pack.tone)) {
      throw new TypeError('The selected writing style is invalid.');
    }
    if (!pack.outputs || required.some((key) => typeof pack.outputs[key] !== 'string' || !pack.outputs[key].trim())) {
      throw new TypeError('The generated content pack is incomplete.');
    }
  }

  // A visitor without a saved session is a normal signed-out state.
  // getUser() returns AuthSessionMissingError in that case, so use getSession()
  // to read the persisted session and return null when none exists.
  async function currentUser() {
    const { data, error } = await getClient().auth.getSession();
    if (error) throw error;
    return data.session?.user || null;
  }

  async function signUp(email, password) {
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || password.length < 10) {
      throw new TypeError('Enter a valid email and a password of at least 10 characters.');
    }
    const { data, error } = await getClient().auth.signUp({
      email: email.trim(),
      password
    });
    if (error) throw error;
    return data;
  }

  async function signIn(email, password) {
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      throw new TypeError('Enter your email and password.');
    }
    const { data, error } = await getClient().auth.signInWithPassword({
      email: email.trim(),
      password
    });
    if (error) throw error;
    return data;
  }

  async function signOut() {
    const { error } = await getClient().auth.signOut();
    if (error) throw error;
  }

  async function savePack(pack) {
    validatePack(pack);
    const user = await currentUser();
    if (!user) throw new Error('Sign in before saving content to your cloud library.');
    const row = {
      id: pack.cloudId || crypto.randomUUID(),
      user_id: user.id,
      title: pack.topic.trim().slice(0, 120),
      topic: pack.topic.trim(),
      platform: pack.platform,
      tone: pack.tone,
      brand_name: typeof pack.brand === 'string' ? pack.brand.trim().slice(0, 60) : '',
      target_audience: typeof pack.audience === 'string' ? pack.audience.trim().slice(0, 100) : '',
      outputs: pack.outputs
    };
    const { data, error } = await getClient()
      .from('content_packs')
      .upsert(row, { onConflict: 'id' })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async function listPacks() {
    const user = await currentUser();
    if (!user) throw new Error('Sign in to open your cloud library.');
    const { data, error } = await getClient()
      .from('content_packs')
      .select('id,title,topic,platform,tone,brand_name,target_audience,outputs,created_at,updated_at')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(100);
    if (error) throw error;
    return (data || []).map((row) => ({
      id: row.id,
      cloudId: row.id,
      topic: row.topic,
      platform: row.platform,
      tone: row.tone,
      brand: row.brand_name,
      audience: row.target_audience,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      outputs: row.outputs
    }));
  }

  async function deletePack(id) {
    if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) {
      throw new TypeError('A valid cloud content ID is required.');
    }
    const user = await currentUser();
    if (!user) throw new Error('Sign in to manage your cloud library.');
    const { error } = await getClient()
      .from('content_packs')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) throw error;
  }

  window.CreatorFlowCloud = Object.freeze({
    isConfigured,
    currentUser,
    signUp,
    signIn,
    signOut,
    savePack,
    listPacks,
    deletePack
  });
})();
