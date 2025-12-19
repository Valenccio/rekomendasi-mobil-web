const API_BASE = "http://localhost:8000"; // nanti saat deploy jadi https://domainkamu.com/api

const el = (id) => document.getElementById(id);

function valOrNull(id){
  const v = el(id).value.trim();
  return v === "" ? null : v;
}
function numOrNull(id){
  const v = el(id).value.trim();
  if(v === "") return null;
  return Number(v);
}

function setLoading(isLoading){
  const btn = el("btn");
  btn.disabled = isLoading;
  btn.textContent = isLoading ? "Memproses..." : "Cari Rekomendasi";
}

function buildSuggestions(payload){
  const s = [];
  // heuristik sederhana tapi efektif
  if (payload.km_max !== null && payload.km_max <= 20000) s.push("Naikkan **KM max** (contoh: 80.000–150.000).");
  if (payload.tahun_min !== null && payload.tahun_max !== null && (payload.tahun_max - payload.tahun_min) <= 2)
    s.push("Lebarkan rentang **tahun** (contoh: 2015–2023).");
  if (payload.pajak_hidup_only) s.push("Matikan filter **pajak hidup saja**.");
  if (payload.merk) s.push("Coba kosongkan **merk** (pakai Semua).");
  if (payload.kota) s.push("Coba kosongkan **kota** (pakai Semua).");
  if (payload.budget_juta < 120) s.push("Pertimbangkan **naikkan budget** sedikit.");
  if (s.length === 0) s.push("Longgarkan 1–2 filter utama (KM / tahun / merk / kota).");
  return s;
}

function renderKpis(stats, best){
  const kpis = el("kpis");
  kpis.classList.remove("hidden");
  kpis.innerHTML = `
    <div class="kpi"><div class="muted">Listing cocok</div><div class="v">${stats.count}</div></div>
    <div class="kpi"><div class="muted">Min harga</div><div class="v">${stats.min_price.toFixed(1)} jt</div></div>
    <div class="kpi"><div class="muted">Max harga</div><div class="v">${stats.max_price.toFixed(1)} jt</div></div>
    <div class="kpi"><div class="muted">Skor rata-rata</div><div class="v">${stats.avg_score.toFixed(1)}</div></div>
    <div class="kpi" style="grid-column:1/-1">
      <div class="muted">Rekomendasi terbaik</div>
      <div class="v">${best.merk} ${best.model} (${best.tahun}) — ${best.pred_harga_juta.toFixed(1)} jt • skor ${best.pred_score.toFixed(1)}</div>
    </div>
  `;
}

function renderCards(items){
  const cards = el("cards");
  cards.innerHTML = items.map((x, i) => `
    <div class="card">
      <div class="title">${i===0 ? "⭐ " : ""}${x.merk} ${x.model} (${x.tahun})</div>
      <div class="muted">${x.segmen} • ${x.kota} • Warna: ${x.warna}</div>
      <div class="price">${x.pred_harga_juta.toFixed(1)} jt <span class="good">• skor ${x.pred_score.toFixed(1)}</span></div>
      <div class="chips">
        <span class="chip">Trans: ${x.transmisi}</span>
        <span class="chip">BBM: ${x.bahan_bakar}</span>
        <span class="chip">KM: ${Number(x.kilometer).toLocaleString("id-ID")} km</span>
        <span class="chip">CC: ${x.kapasitas_cc} cc</span>
        <span class="chip">Pemilik: ${x.jumlah_pemilik}</span>
        <span class="chip">Servis: ${x.riwayat_servis}</span>
        <span class="chip">Banjir: ${x.bekas_banjir}</span>
        <span class="chip">Tabrak: ${x.bekas_tabrak}</span>
        <span class="chip">Pajak: ${x.pajak_hidup}</span>
      </div>
    </div>
  `).join("");
}

el("btn").addEventListener("click", async () => {
  el("msg").textContent = "";
  el("cards").innerHTML = "";
  el("kpis").classList.add("hidden");

  const budget = Number(el("budget").value);
  const topN = Number(el("top_n").value);

  if (!Number.isFinite(budget) || budget < 10){
    el("msg").textContent = "Budget tidak valid. Minimal 10 juta.";
    return;
  }
  if (!Number.isFinite(topN) || topN < 1 || topN > 50){
    el("msg").textContent = "Top-N tidak valid (1–50).";
    return;
  }

  const payload = {
    budget_juta: budget,
    top_n: topN,
    merk: valOrNull("merk"),
    segmen: valOrNull("segmen"),
    transmisi: valOrNull("transmisi"),
    bahan_bakar: valOrNull("bahan_bakar"),
    kota: valOrNull("kota"),
    tahun_min: numOrNull("tahun_min"),
    tahun_max: numOrNull("tahun_max"),
    km_min: numOrNull("km_min"),
    km_max: numOrNull("km_max"),
    tanpa_banjir: el("tanpa_banjir").checked,
    tanpa_tabrak: el("tanpa_tabrak").checked,
    pajak_hidup_only: el("pajak_hidup_only").checked
  };

  setLoading(true);
  el("msg").textContent = "Mengambil rekomendasi…";

  try{
    const res = await fetch(`${API_BASE}/recommend`, {
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    if(!data.items || data.items.length === 0){
      const sugg = buildSuggestions(payload);
      el("msg").innerHTML =
        `<b>Tidak ada data cocok setelah filter.</b><br/><br/>Saran:<ul>` +
        sugg.map(x => `<li>${x}</li>`).join("") +
        `</ul>`;
      return;
    }

    el("msg").textContent = "";
    renderKpis(data.stats, data.best);
    renderCards(data.items);

  }catch(e){
    el("msg").textContent = "Gagal memanggil API. Pastikan backend aktif dan API_BASE benar.";
  }finally{
    setLoading(false);
  }
});
