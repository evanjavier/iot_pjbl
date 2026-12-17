async function fetchJson(url, opts) {
  const res = await fetch(url, opts);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

function esc(val) {
  if (val === null || val === undefined) return "-";
  return String(val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function badgeKeadaanPerangkat(status) {
  if (status === "daring") return '<span class="badge badge-ok">Daring</span>';
  if (status === "luring_shutdown") return '<span class="badge badge-warn">Luring (Shutdown)</span>';
  return '<span class="badge badge-danger">Luring (Hilang Kontak / Will)</span>';
}

function renderChart(points) {
  const svg = document.getElementById("inferenceChart");
  if (!points.length) {
    svg.innerHTML = '<text x="20" y="100" fill="#94a3b8" font-size="14">Belum ada data inferensi pada rentang ini.</text>';
    return;
  }
  const vals = points.map((p) => Number(p.nilai_inferensi ?? 0));
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const span = maxV - minV || 1;
  const w = 860, h = 170, padX = 25, padY = 20;

  const coords = vals.map((v, i) => {
    const x = padX + (points.length === 1 ? w / 2 : (i / (points.length - 1)) * w);
    const y = padY + h - ((v - minV) / span) * h;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  svg.innerHTML = `
    <polyline fill="none" stroke="#38bdf8" stroke-width="2.2" points="${coords.join(" ")}" />
    <text x="10" y="16" fill="#94a3b8" font-size="11">Max: ${maxV.toFixed(2)}</text>
    <text x="10" y="205" fill="#94a3b8" font-size="11">Min: ${minV.toFixed(2)} (${points.length} titik)</text>
  `;
}

async function refreshAll() {
  const excludeSyn = document.getElementById("chkExcludeSynthetic").checked;
  const devFilter = document.getElementById("selDeviceFilter").value;
  const rangeFilter = document.getElementById("selTimeRange").value;

  const [devData, infData, otaData, healthData, alarmData, fwData] = await Promise.all([
    fetchJson("/api/perangkat"),
    fetchJson(`/api/telemetri/inferensi?rentang=${encodeURIComponent(rangeFilter)}&exclude_synthetic=${excludeSyn}&device_id=${encodeURIComponent(devFilter)}`),
    fetchJson("/api/ota/ringkasan"),
    fetchJson(`/api/kesehatan/penerimaan?exclude_synthetic=${excludeSyn}`),
    fetchJson("/api/alarm"),
    fetchJson("/api/firmware"),
  ]);

  // Update dropdown perangkat
  const selDev = document.getElementById("selDeviceFilter");
  const curDev = selDev.value;
  selDev.innerHTML = '<option value="">Semua Perangkat</option>' +
    devData.perangkat.map((d) => `<option value="${esc(d.device_id)}">${esc(d.device_id)}</option>`).join("");
  selDev.value = curDev;

  // D1 & D2
  const onlineCnt = devData.perangkat.filter((d) => d.status_koneksi === "daring").length;
  document.getElementById("kpiOnline").textContent = `${onlineCnt} / ${devData.perangkat.length}`;
  document.getElementById("tblDevices").innerHTML = devData.perangkat.map((d) => `
    <tr>
      <td><code>${esc(d.device_id)}</code></td>
      <td>${esc(d.tenant)}</td>
      <td>${badgeKeadaanPerangkat(d.status_koneksi)}</td>
      <td>${esc(d.alasan_luring || "-")}</td>
      <td><strong>${esc(d.fw_versi_aktif)}</strong></td>
      <td>${esc(d.terakhir_terlihat)}</td>
    </tr>
  `).join("");

  // D3
  renderChart(infData.data);
  document.getElementById("tblInference").innerHTML = [...infData.data].reverse().slice(0, 30).map((r) => `
    <tr>
      <td>${esc(r.ts_efektif)}</td>
      <td><code>${esc(r.device_id)}</code></td>
      <td><span class="badge badge-info">${esc(r.label_inferensi)}</span></td>
      <td>${Number(r.nilai_inferensi ?? 0).toFixed(2)}</td>
      <td>${(Number(r.skor_kepercayaan ?? 0) * 100).toFixed(1)}%</td>
      <td>${Number(r.latensi_ms ?? 0).toFixed(1)}</td>
      <td>${esc(r.mode)}${r.synthetic ? " (sintetis)" : ""}</td>
      <td>${r.di_luar_rentang ? '<span class="badge badge-warn">Di luar rentang</span>' : '<span class="badge badge-ok">Normal</span>'}</td>
    </tr>
  `).join("");

  // D4
  document.getElementById("kpiStalled").textContent = otaData.jumlah_mandek;
  document.getElementById("tblOta").innerHTML = otaData.kampanye.map((c) => `
    <tr>
      <td><code>${esc(c.campaign_id)}</code></td>
      <td><code>${esc(c.target_device_id)}</code></td>
      <td>${esc(c.fw_version)}</td>
      <td><span class="badge badge-info">${esc(c.state)}</span></td>
      <td>${esc(c.chunk_diterima)} / ${esc(c.chunk_total)}</td>
      <td>${esc(c.lama_di_state_detik)} dtk</td>
      <td>${c.mandek ? '<span class="badge badge-danger">MANDEK</span>' : esc(c.status_kampanye)}</td>
    </tr>
  `).join("");
  document.getElementById("tblOtaFailed").innerHTML = otaData.riwayat_gagal.map((c) => `
    <tr>
      <td><code>${esc(c.campaign_id)}</code></td>
      <td><code>${esc(c.target_device_id)}</code></td>
      <td><span class="badge badge-danger">${esc(c.status_kampanye)}</span></td>
      <td>${esc(c.alasan_gagal)}</td>
    </tr>
  `).join("");

  // Firmware dropdown
  const fwSel = document.getElementById("otaFwSelect");
  const curFw = fwSel.value;
  fwSel.innerHTML = fwData.firmware.map((f) =>
    `<option value="${f.id}">v${esc(f.fw_version)} (${esc(f.nama_file)})</option>`
  ).join("");
  if (curFw) fwSel.value = curFw;

  // D5
  const ring = healthData.ringkasan;
  document.getElementById("kpiAccepted").textContent = ring.total_diterima;
  document.getElementById("kpiRejected").textContent = `${ring.total_ditolak} (${ring.laju_penolakan_persen}%)`;
  document.getElementById("kpiDuplicate").textContent = `${ring.total_duplikat} (${ring.laju_duplikat_persen}%)`;
  document.getElementById("tblDeadLetter").innerHTML = healthData.surat_mati.slice(0, 20).map((s) => `
    <tr>
      <td>${esc(s.ts_terima)}</td>
      <td><code>${esc(s.topik)}</code></td>
      <td><span class="badge badge-danger">${esc(s.alasan_penolakan)}</span></td>
      <td>${esc(s.ukuran_byte)} B</td>
    </tr>
  `).join("");

  // D6
  document.getElementById("kpiAlarms").textContent = alarmData.alarm_aktif.length;
  document.getElementById("tblAlarms").innerHTML = alarmData.riwayat.slice(0, 25).map((a) => `
    <tr>
      <td>${esc(a.ts_efektif)}</td>
      <td><code>${esc(a.device_id)}</code></td>
      <td>${esc(a.kode_kejadian)}</td>
      <td><span class="badge ${a.tingkat === "critical" ? "badge-danger" : "badge-warn"}">${esc(a.tingkat)}</span></td>
      <td>${esc(a.pesan)}</td>
      <td>${a.diakui ? "Diakui" : `<button class="btn btn-secondary btn-sm" onclick="ackAlarm(${a.id})">Akui</button>`}</td>
    </tr>
  `).join("");
}

window.ackAlarm = async function (id) {
  await fetchJson(`/api/alarm/${id}/akui`, { method: "POST" });
  await refreshAll();
};

document.getElementById("formUploadFw").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData();
  fd.append("fw_version", document.getElementById("fwVersion").value);
  fd.append("fw_version_code", document.getElementById("fwCode").value);
  fd.append("catatan_perubahan", document.getElementById("fwNotes").value);
  fd.append("file", document.getElementById("fwFile").files[0]);
  const res = await fetchJson("/api/firmware/upload", { method: "POST", body: fd });
  document.getElementById("fwMsg").textContent = `Tersimpan: v${res.firmware.fw_version} (SHA256: ${res.firmware.fw_sha256.slice(0, 12)}...)`;
  await refreshAll();
});

document.getElementById("formStartOta").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = {
    firmware_id: Number(document.getElementById("otaFwSelect").value),
    device_id: document.getElementById("otaDeviceId").value,
    tenant: document.getElementById("otaTenant").value,
  };
  const res = await fetchJson("/api/ota/kampanye", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  document.getElementById("otaMsg").textContent = `Kampanye ${res.manifest.campaign_id} dikirim ke ${res.manifest.device_id}`;
  await refreshAll();
});

document.getElementById("btnRefresh").addEventListener("click", refreshAll);
document.getElementById("chkExcludeSynthetic").addEventListener("change", refreshAll);
document.getElementById("selDeviceFilter").addEventListener("change", refreshAll);
document.getElementById("selTimeRange").addEventListener("change", refreshAll);

refreshAll();
setInterval(refreshAll, 3000);
