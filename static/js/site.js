// site.js - simple client-side renderer for packages stored as JSON files in /data/packages
async function loadPackages() {
  const listEl = document.getElementById('packages-list');
  const featuredEl = document.getElementById('featured');
  try {
    const idxResp = await fetch('/data/index.json');
    const index = await idxResp.json(); // array of filenames like ["goa-beach-escape.json", ...]
    const packages = [];
    for (const filename of index) {
      const resp = await fetch('/data/packages/' + filename);
      if (!resp.ok) continue;
      const pkg = await resp.json();
      packages.push(pkg);
    }
    packages.sort((a,b)=> (a.title||'').localeCompare(b.title||''));
    renderPackages(packages, listEl);
    renderFeatured(packages.slice(0,3), featuredEl);
  } catch (e) {
    console.error('Failed to load packages', e);
  }
}

function renderPackages(packages, container) {
  if (!container) return;
  container.innerHTML = '';
  packages.forEach(p => {
    const a = document.createElement('a');
    a.href = '/package.html?slug=' + encodeURIComponent(p.slug);
    a.className = 'card';
    a.innerHTML = `
      <img src="${p.image}" alt="${escapeHtml(p.title)}">
      <div class="body">
        <h3>${escapeHtml(p.title)}</h3>
        <p>${escapeHtml(p.short_description || '')}</p>
        <div style="display:flex;gap:0.5rem">
          <a class="btn" href="/package.html?slug=${encodeURIComponent(p.slug)}">Details</a>
          <a class="btn" target="_blank" href="https://wa.me/${p.whatsapp}">WhatsApp</a>
        </div>
      </div>
    `;
    container.appendChild(a);
  });
}

function renderFeatured(packages, container) {
  if (!container) return;
  container.innerHTML = '';
  packages.forEach(p => {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
      <img src="${p.image}" alt="${escapeHtml(p.title)}">
      <div class="body">
        <h3>${escapeHtml(p.title)}</h3>
        <p>${escapeHtml(p.short_description || '')}</p>
        <a class="btn" href="/package.html?slug=${encodeURIComponent(p.slug)}">View Package</a>
      </div>
    `;
    container.appendChild(div);
  });
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":\"&#39;\"}[m]});
}

async function loadPackageDetail() {
  const params = new URLSearchParams(location.search);
  const slug = params.get('slug');
  if (!slug) return;
  try {
    const resp = await fetch('/data/packages/' + slug + '.json');
    if (!resp.ok) {
      document.getElementById('package-detail').innerHTML = '<p>Package not found.</p>';
      return;
    }
    const p = await resp.json();
    const el = document.getElementById('package-detail');
    el.innerHTML = `
      <article class="card">
        <img src="${p.image}" alt="${escapeHtml(p.title)}">
        <div class="body">
          <h2>${escapeHtml(p.title)}</h2>
          <p><strong>Price:</strong> ${escapeHtml(p.price)}</p>
          <p><strong>Duration:</strong> ${p.days}D / ${p.nights}N</p>
          <div>${(window.marked ? window.marked(p.body || '') : p.body || '')}</div>
          <div style="margin-top:1rem;display:flex;gap:0.5rem">
            <a class="btn" target="_blank" href="https://wa.me/${p.whatsapp}">WhatsApp Owner</a>
            <a class="btn" href="mailto:info@chaloon tour.com">Email</a>
            <a class="btn" href="tel:+919999999999">Call</a>
          </div>
        </div>
      </article>
    `;
  } catch (e) {
    console.error(e);
  }
}

// initialize
document.addEventListener('DOMContentLoaded', function(){
  if (document.getElementById('packages-list')) {
    loadPackages();
  }
  if (document.getElementById('featured')) {
    loadPackages();
  }
  if (document.getElementById('package-detail')) {
    loadPackageDetail();
  }
});
