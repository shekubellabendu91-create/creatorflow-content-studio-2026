'use strict';

(function initCreatorFlow() {
  const contentApi = window.CreatorFlowContent;
  if (!contentApi) {
    const error = document.getElementById('error');
    if (error) error.textContent = 'CreatorFlow could not load. Refresh the page and try again.';
    return;
  }

  const { cleanTopic, buildContent } = contentApi;
  const topicInput = document.getElementById('topic');
  const platformInput = document.getElementById('platform');
  const toneInput = document.getElementById('tone');
  const generateButton = document.getElementById('generate');
  const regenerateButton = document.getElementById('regenerate');
  const errorEl = document.getElementById('error');
  const resultsEl = document.getElementById('results');
  const characterCount = document.getElementById('character-count');
  const outputIds = ['hook', 'script', 'caption', 'cta', 'hashtags'];
  let variantIndex = 0;
  let currentContent = null;
  let currentTopic = '';
  const downloadJsonButton = document.getElementById('download-json');
  const downloadCsvButton = document.getElementById('download-csv');

  if (!topicInput || !platformInput || !toneInput || !generateButton || !errorEl || !resultsEl) return;

  function updateCharacterCount() {
    if (characterCount) characterCount.textContent = `${cleanTopic(topicInput.value).length}/200 characters`;
  }

  function generate() {
    errorEl.textContent = '';
    const topic = cleanTopic(topicInput.value);

    if (!topic) {
      resultsEl.hidden = true;
      errorEl.textContent = 'Please enter a topic first.';
      topicInput.focus();
      return;
    }

    try {
      const content = buildContent(topic, platformInput.value, toneInput.value, variantIndex);
      currentContent = content;
      currentTopic = topic;
      window.dispatchEvent(new CustomEvent('creatorflow:content-generated', { detail: { topic, platform: platformInput.value, tone: toneInput.value, content, source: 'template' } }));
      if (downloadJsonButton) downloadJsonButton.disabled = false;
      if (downloadCsvButton) downloadCsvButton.disabled = false;
      outputIds.forEach((id) => {
        const output = document.getElementById(id);
        if (output) output.textContent = content[id];
      });
      variantIndex += 1;
      resultsEl.hidden = false;
      if (regenerateButton) regenerateButton.hidden = false;
      if (typeof resultsEl.scrollIntoView === 'function') resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
      resultsEl.hidden = true;
      errorEl.textContent = error instanceof RangeError
        ? error.message
        : 'We could not generate this content. Please check your topic and try again.';
    }
  }

  function legacyCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } finally {
      textarea.remove();
    }
    return copied;
  }

  async function copyOutput(id, button) {
    const output = document.getElementById(id);
    const text = output ? output.textContent : '';
    if (!text) return;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else if (!legacyCopy(text)) {
        throw new Error('Copy unavailable');
      }
      const original = button.textContent;
      button.textContent = 'Copied!';
      setTimeout(() => { button.textContent = original; }, 1200);
      errorEl.textContent = '';
    } catch {
      errorEl.textContent = 'Copy failed. Please select and copy the text manually.';
    }
  }

  function downloadFile(filename, contents, mimeType) {
    const blob = new Blob([contents], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function getExportRecord() {
    if (!currentContent) return null;
    return {
      product: 'CreatorFlow Studio',
      topic: currentTopic,
      platform: platformInput.value,
      tone: toneInput.value,
      generatedAt: new Date().toISOString(),
      hook: currentContent.hook,
      script: currentContent.script,
      caption: currentContent.caption,
      cta: currentContent.cta,
      hashtags: currentContent.hashtags
    };
  }

  function csvCell(value) {
    return '"' + String(value ?? '').replace(/"/g, '""') + '"';
  }

  if (downloadJsonButton) {
    downloadJsonButton.addEventListener('click', () => {
      const record = getExportRecord();
      if (!record) return;
      downloadFile('creatorflow-content-pack.json', JSON.stringify(record, null, 2), 'application/json;charset=utf-8');
    });
  }

  if (downloadCsvButton) {
    downloadCsvButton.addEventListener('click', () => {
      const record = getExportRecord();
      if (!record) return;
      const csv = ['field,value', ...Object.entries(record).map(([key, value]) => csvCell(key) + ',' + csvCell(value))].join('\r\n');
      downloadFile('creatorflow-content-pack.csv', csv, 'text/csv;charset=utf-8');
    });
  }

  window.addEventListener('creatorflow:content-generated', (event) => {
    const detail = event.detail || {};
    const content = detail.content;
    if (!content || outputIds.some((id) => typeof content[id] !== 'string' || !content[id].trim())) return;
    currentContent = content;
    currentTopic = cleanTopic(detail.topic || topicInput.value);
    if (detail.platform) platformInput.value = detail.platform;
    if (detail.tone) toneInput.value = detail.tone;
    if (downloadJsonButton) downloadJsonButton.disabled = false;
    if (downloadCsvButton) downloadCsvButton.disabled = false;
  });

  generateButton.addEventListener('click', generate);
  if (regenerateButton) regenerateButton.addEventListener('click', generate);
  topicInput.addEventListener('input', updateCharacterCount);
  topicInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) generate();
  });
  updateCharacterCount();

  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', () => copyOutput(button.dataset.copy, button));
  });
})();