const API_BASE = "http://localhost:8000";

const el = (id) => document.getElementById(id);

function renderKpis(k){
  const box = el("kpis");
  box.classList.remove("hidden");
  box.innerHTML = `
    <div class="kpi"><div class="muted">Jumlah listing</div><div class="v">${k.count}</div></div>
    <div class="kpi"><div class="muted">Rata-rata harga</div><div class="v">${k.avg_price ? k.avg_price.toFixed(1) + " jt" : "-"}</div></div>
    <div class="kpi"><div class="muted">Median KM</div><div class="v">${k.median_km.toLocaleString("id-ID")} km</div></div>
    <div class="kpi"><div class="muted">Rata-rata skor</div><div class="v">${k.avg_score ? k.avg_score.toFixed(1) : "-"}</div></div>
  `;
}

function plotPie(divId, labels, values){
  Plotly.newPlot(divId, [{
    type: "pie",
    labels, values,
    hole: 0.55,
    textinfo: "percent+label"
  }], {
    margin:{l:10,r:10,t:10,b:10},
    paper_bgcolor:"rgba(0,0,0,0)",
    plot_bgcolor:"rgba(0,0,0,0)",
    font:{color:"#fff"}
  }, {displayModeBar:false});
}

function plotBar(divId, x, y, xTitle, yTitle){
  Plotly.newPlot(divId, [{
    type: "bar",
    x, y
  }], {
    margin:{l:40,r:10,t:10,b:40},
    paper_bgcolor:"rgba(0,0,0,0)",
    plot_bgcolor:"rgba(0,0,0,0)",
    font:{color:"#fff"},
    xaxis:{title:xTitle, tickangle:-15},
    yaxis:{title:yTitle}
  }, {displayModeBar:false});
}

function plotLine(divId, x, y, xTitle, yTitle){
  Plotly.newPlot(divId, [{
    type:"scatter",
    mode:"lines+markers",
    x, y
  }], {
    margin:{l:50,r:10,t:10,b:40},
    paper_bgcolor:"rgba(0,0,0,0)",
    plot_bgcolor:"rgba(0,0,0,0)",
    font:{color:"#fff"},
    xaxis:{title:xTitle},
    yaxis:{title:yTitle}
  }, {displayModeBar:false});
}

(async function(){
  const res = await fetch(`${API_BASE}/explore`);
  const data = await res.json();

  renderKpis(data.kpis);

  plotPie(
    "chart_segmen",
    data.segmen.map(d => d.segmen),
    data.segmen.map(d => d.total)
  );

  plotBar(
    "chart_merk",
    data.top_merk.map(d => d.merk),
    data.top_merk.map(d => d.total),
    "Merk", "Total"
  );

  plotBar(
    "chart_kota",
    data.top_kota.map(d => d.kota),
    data.top_kota.map(d => d.total),
    "Kota", "Total"
  );

  plotLine(
    "chart_year",
    data.avg_year.map(d => d.tahun),
    data.avg_year.map(d => d.avg_harga_juta),
    "Tahun", "Rata-rata harga (juta)"
  );

  plotBar(
    "chart_km",
    data.km_bin.map(d => d.km_bin),
    data.km_bin.map(d => d.total),
    "KM bin", "Total"
  );
})();
