// Mappa delle webcam della pagina. Leaflet è copiato nel sito; le tessere arrivano da openstreetmap.org.
(() => {
  const box = document.getElementById('mappa');
  if (!box || !window.L) return;
  const cards = [...document.querySelectorAll('.cam')];
  const map = L.map(box, { scrollWheelZoom: false });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 17,
    referrerPolicy: 'strict-origin-when-cross-origin',
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'
  }).addTo(map);
  const seen = {};
  const points = [];
  cards.forEach((c, i) => {
    if (!c.dataset.pos) return;
    let [lat, lon] = c.dataset.pos.split(',').map(Number);
    // webcam nello stesso punto: le apro a ventaglio perché si possano toccare tutte
    const k = c.dataset.pos;
    const n = seen[k] = (seen[k] || 0) + 1;
    if (n > 1) { lat += 0.0022 * Math.cos(n * 2.1); lon += 0.0032 * Math.sin(n * 2.1); }
    const ferma = 'ferma' in c.dataset;
    const marker = L.marker([lat, lon], {
      icon: L.divIcon({ className: '', html: '<span class="pin' + (ferma ? ' ferma' : '') + '">' + (i + 1) + '</span>', iconSize: [28, 28], iconAnchor: [14, 14] })
    }).addTo(map);
    points.push([lat, lon]);
    marker.bindPopup(() => {
      const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
      const p = el('div', '', 'scheda');
      p.append(el('b', (i + 1) + '. ' + c.querySelector('.name .nm, .name').textContent.trim()));
      p.append(el('p', c.querySelector('.desc').textContent));
      if (!ferma && !c.classList.contains('err')) {
        const img = el('img'); img.alt = ''; img.src = c.querySelector('img').src;
        img.addEventListener('error', () => img.remove());
        p.append(img);
      }
      if ('circa' in c.dataset) p.append(el('small', 'Posizione sulla mappa indicativa'));
      const b = el('button', 'Vai alla webcam'); b.type = 'button';
      b.addEventListener('click', () => { map.closePopup(); c.scrollIntoView(); });
      p.append(b);
      return p;
    }, { maxWidth: 220, minWidth: 200 });
  });
  map.fitBounds(points, { padding: [18, 18] });
})();
