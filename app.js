let currentPost = null;
let translationData = null;

function log(msg, type = 'info') {
  const c = document.getElementById('logContainer');
  const t = new Date().toTimeString().slice(0,8);
  const e = document.createElement('div');
  e.className = 'log-entry';
  e.innerHTML = `<span class="log-t">${t}</span><span class="log-${type}">${msg}</span>`;
  c.appendChild(e);
  c.scrollTop = c.scrollHeight;
}

function setStatus(text, state = '') {
  document.getElementById('statusText').textContent = text;
  const dot = document.getElementById('statusDot');
  dot.className = 'dot ' + state;
}

function getAuth() {
  const user = document.getElementById('wpUser').value.trim();
  const pass = document.getElementById('wpPass').value.trim();
  return 'Basic ' + btoa(user + ':' + pass);
}

async function fetchPost() {
  const url = document.getElementById('wpUrl').value.trim().replace(/\/$/, '');
  const id = document.getElementById('postId').value.trim();
  if (!url || !id) return alert('Completa la URL del sitio y el Post ID');

  const btn = document.getElementById('fetchBtnContent');
  btn.innerHTML = '<span class="spinner"></span>';
  log(`Descargando post ID ${id}...`, 'info');

  try {
    const res = await fetch(`${url}/wp-json/wp/v2/posts/${id}`, {
      headers: { 'Authorization': getAuth() }
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}`);
    }

    currentPost = await res.json();
    log(`Post obtenido: "${currentPost.title.rendered}"`, 'ok');

    // Show post card
    const words = currentPost.content.rendered.replace(/<[^>]+>/g, '').trim().split(/\s+/).length;
    document.getElementById('postCard').innerHTML = `
      <div class="post-card-title">${currentPost.title.rendered}</div>
      <div class="post-meta">
        <span>🆔 ID: ${currentPost.id}</span>
        <span>📅 ${new Date(currentPost.date).toLocaleDateString('es-ES')}</span>
        <span>📝 ~${words} palabras</span>
        <span class="tag tag-red">${currentPost.status}</span>
        <span class="tag tag-blue">EN</span>
        ${currentPost.link ? `<a href="${currentPost.link}" target="_blank" style="color:var(--accent2);font-family:'Space Mono',monospace;font-size:10px;">🔗 Ver</a>` : ''}
      </div>
      ${currentPost.excerpt?.rendered ? `<div style="font-size:12px;color:var(--ink2);margin-top:10px;font-family:'Space Mono',monospace;line-height:1.6;">${currentPost.excerpt.rendered.replace(/<[^>]+>/g,'').slice(0,180)}...</div>` : ''}
    `;

    document.getElementById('postPreview').style.display = 'block';
    document.getElementById('noPostMsg').style.display = 'none';
    setStatus(`Post #${currentPost.id} cargado. Descarga el JSON y tradúcelo.`, 'amber');
    checkUploadReady();
  } catch(e) {
    log(`Error: ${e.message}`, 'err');
    setStatus('Error al obtener el post', 'red');
  }

  btn.innerHTML = '↓ Fetch';
}

function downloadJSON() {
  if (!currentPost) return;

  const exportData = {
    _meta: {
      source_post_id: currentPost.id,
      source_lang: 'en',
      source_url: currentPost.link,
      downloaded_at: new Date().toISOString(),
      instructions: "Traduce los campos: title, content, excerpt, slug, meta_title, meta_desc. No modifiques _meta."
    },
    title: currentPost.title?.rendered || '',
    content: currentPost.content?.rendered || '',
    excerpt: currentPost.excerpt?.rendered?.replace(/<[^>]+>/g, '').trim() || '',
    slug: currentPost.slug || '',
    meta_title: currentPost.yoast_head_json?.title || currentPost.title?.rendered || '',
    meta_desc: currentPost.yoast_head_json?.description || currentPost.excerpt?.rendered?.replace(/<[^>]+>/g, '').trim() || ''
  };

  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `post-${currentPost.id}-en.json`;
  a.click();
  log(`JSON descargado: post-${currentPost.id}-en.json`, 'ok');
  setStatus('JSON descargado. Tradúcelo y súbelo en el panel derecho.', 'amber');
}

function handleFile(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);

      // Validate
      if (!data.title && !data.content) {
        throw new Error('El JSON no tiene los campos requeridos (title, content)');
      }

      translationData = data;

      // Update UI
      document.getElementById('uploadZone').classList.add('has-file');
      document.getElementById('uploadIcon').textContent = '✅';
      document.getElementById('uploadLabel').textContent = file.name;
      document.getElementById('uploadSub').textContent = `${(file.size/1024).toFixed(1)} KB · JSON válido`;

      // Preview
      const words = (data.content || '').replace(/<[^>]+>/g, '').trim().split(/\s+/).length;
      document.getElementById('translationCard').innerHTML = `
        <div class="post-card-title">${data.title || '(sin título)'}</div>
        <div class="post-meta">
          <span>📝 ~${words} palabras</span>
          ${data.slug ? `<span>🔗 /${data.slug}</span>` : ''}
          ${data._meta?.source_post_id ? `<span class="tag tag-amber">Fuente: #${data._meta.source_post_id}</span>` : ''}
        </div>
        ${data.excerpt ? `<div style="font-size:12px;color:var(--ink2);margin-top:10px;font-family:'Space Mono',monospace;line-height:1.6;">${data.excerpt.slice(0,180)}...</div>` : ''}
      `;
      document.getElementById('jsonLoadedPreview').style.display = 'block';

      log(`JSON cargado: "${data.title}"`, 'ok');
      checkUploadReady();
    } catch(err) {
      log(`Error al leer JSON: ${err.message}`, 'err');
      translationData = null;
      document.getElementById('uploadZone').classList.remove('has-file');
      document.getElementById('uploadIcon').textContent = '❌';
      document.getElementById('uploadLabel').textContent = 'Archivo inválido';
      document.getElementById('uploadSub').textContent = err.message;
    }
  };
  reader.readAsText(file);
}

function checkUploadReady() {
  const ready = currentPost && translationData && document.getElementById('targetLang').value;
  document.getElementById('uploadBtn').disabled = !ready;
  if (ready) setStatus('Listo para subir. Revisa los datos y haz click en Subir.', 'green');
}

document.getElementById('targetLang').addEventListener('change', checkUploadReady);

async function uploadTranslation() {
  if (!currentPost || !translationData) return;

  const url = document.getElementById('wpUrl').value.trim().replace(/\/$/, '');
  const lang = document.getElementById('targetLang').value;
  const targetId = document.getElementById('targetPostId').value.trim();
  const status = document.getElementById('postStatus').value;
  const auth = getAuth();

  if (!lang) return alert('Selecciona el idioma destino');

  const btn = document.getElementById('uploadBtn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Subiendo...';

  log(`Subiendo traducción al idioma: ${lang.toUpperCase()}...`, 'info');

  const payload = {
    title: translationData.title,
    content: translationData.content,
    excerpt: translationData.excerpt || '',
    status: status,
    lang: lang,
    ...(translationData.slug ? { slug: translationData.slug } : {}),
    // Vincular con el post original
    translations: {
      en: currentPost.id,
      [lang]: targetId ? parseInt(targetId) : undefined
    }
  };

  // Limpiar undefined
  if (!payload.translations[lang]) delete payload.translations[lang];

  try {
    let res, newPost;

    if (targetId) {
      // Update post existente
      log(`Actualizando post existente ID ${targetId}...`, 'info');
      res = await fetch(`${url}/wp-json/wp/v2/posts/${targetId}`, {
        method: 'PUT',
        headers: { 'Authorization': auth, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } else {
      // Crear nuevo post
      log(`Creando nuevo post en ${lang.toUpperCase()}...`, 'info');
      res = await fetch(`${url}/wp-json/wp/v2/posts`, {
        method: 'POST',
        headers: { 'Authorization': auth, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}`);
    }

    newPost = await res.json();
    log(`✓ Post creado/actualizado → ID: ${newPost.id}`, 'ok');

    // Vincular con Polylang
    log('Vinculando con Polylang...', 'info');
    const pllRes = await fetch(`${url}/wp-json/pll/v1/post`, {
      method: 'POST',
      headers: { 'Authorization': auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: currentPost.id,
        translations: { en: currentPost.id, [lang]: newPost.id }
      })
    });

    if (pllRes.ok) {
      log(`✓ Posts vinculados en Polylang (en ↔ ${lang})`, 'ok');
    } else {
      log(`⚠ Polylang: vincula manualmente en el editor (en ↔ ${lang})`, 'warn');
    }

    // Success UI
    setStatus(`¡Listo! Post subido como ${status} en ${lang.toUpperCase()}`, 'green');
    const resultBox = document.getElementById('resultBox');
    resultBox.classList.add('show');
    document.getElementById('resultTitle').textContent = newPost.title?.rendered || translationData.title;
    document.getElementById('resultMeta').innerHTML = `
      <div class="post-meta" style="margin-top:8px;">
        <span class="tag tag-green">ID: ${newPost.id}</span>
        <span class="tag tag-blue">${lang.toUpperCase()}</span>
        <span class="tag ${status === 'publish' ? 'tag-green' : 'tag-amber'}">${status}</span>
      </div>
    `;
    if (newPost.link) {
      document.getElementById('resultLink').href = newPost.link;
      document.getElementById('resultLink').textContent = `→ ${newPost.link}`;
    }

  } catch(e) {
    log(`✗ Error: ${e.message}`, 'err');
    setStatus('Error al subir. Revisa el log.', 'red');
  }

  btn.disabled = false;
  btn.innerHTML = '↑ Subir traducción a WordPress';
}

// Drag & drop
const zone = document.getElementById('uploadZone');
zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag'); });
zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
zone.addEventListener('drop', e => {
  e.preventDefault();
  zone.classList.remove('drag');
  const file = e.dataTransfer.files[0];
  if (file && file.name.endsWith('.json')) {
    document.getElementById('jsonFile').files = e.dataTransfer.files;
    handleFile({ target: { files: [file] } });
  } else {
    log('Solo se aceptan archivos .json', 'warn');
  }
});
