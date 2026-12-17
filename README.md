# Platform IoT Terintegrasi — Kelas 5C (Semester 5, 2026/2027)

Repositori resmi **Kelas 5C (Sisi Platform)** untuk sistem terintegrasi bersama **Kelas 5A (Sisi Perangkat/Edge)** pada mata kuliah Teknologi IoT.

---

## 1. Daftar Anggota Kelompok
| No | Nama Lengkap | NIM | Peran Utama |
| :-: | :--- | :--- | :--- |
| 1 | `[Isi Nama Anggota 1]` | `[NIM 1]` | Arsitektur MQTT, Broker ACL & Ingestion (`V1–V8`) |
| 2 | `[Isi Nama Anggota 2]` | `[NIM 2]` | Basis Data, Server OTA & Dasbor Pemantauan (`D1–D6`) |
| 3 | `[Isi Nama Anggota 3]` | `[NIM 3]` | Statistik 6 Kelompok, Gnuplot & Rantai Laporan LaTeX (`M7`) |

---

## 2. Perintah Build, Menjalankan Layanan, & Laporan PDF
### A. Penyiapan Lingkungan (Python 3.11+)
```bash
python -m venv .venv
# Linux/macOS:
source .venv/bin/activate
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1

pip install -r requirements.txt
cp .env.contoh .env
```

### B. Menjalankan Platform Lengkap (Broker MQTT Lokal + Ingestion + Dasbor)
```bash
python -m alat_bantu.jalankan_platform
```
- **Broker MQTT:** `127.0.0.1:1883` (atau hubungkan ke Mosquitto eksternal dengan `--external-broker`)
- **Dasbor Web:** `http://127.0.0.1:8000`
- **Mode Logger Saja (M1/M2):** `python -m platform.ingestion.ingestor --logger-only`

### C. Menjalankan Simulator Perangkat Kelas 5A (untuk Uji Mandiri)
```bash
python -m alat_bantu.simulator_5a --device-id esp32-node-01 --tenant kelas5
```

### D. Membangkitkan Laporan PDF Otomatis (Satu Perintah — M7)
```bash
bash laporan_otomatis/jalankan.sh 2026-12-01T00:00:00Z 2026-12-31T23:59:59Z
# Atau langsung lintas OS:
python -m laporan_otomatis.jalankan_rantai 2026-12-01T00:00:00Z 2026-12-31T23:59:59Z
```

### E. Menjalankan Suite Pengujian Wajib (`T-ING-01` s.d. `T-SEC-04`)
```bash
pytest -v tests/test_wajib_5c.py
```

---

## 3. Versi Perangkat Lunak & Kontrak
- **Kontrak MQTT:** `v1.0` ([kontrak/kontrak_mqtt_v1.0.md](kontrak/kontrak_mqtt_v1.0.md))
- **Kontrak OTA:** `v1.0` ([kontrak/kontrak_ota_v1.0.md](kontrak/kontrak_ota_v1.0.md))
- **Skema Muatan:** `v1.0` ([platform/skema/muatan_v1.0.json](platform/skema/muatan_v1.0.json))
- **Runtime:** Python 3.11+, FastAPI, Uvicorn, paho-mqtt 2.x, jsonschema, SciPy, NumPy, SQLite 3 (WAL), gnuplot (`pdfcairo`), `pdflatex` (`-no-shell-escape`).

---

## 4. Peta Angka (`stat.json` $\rightarrow$ `nilai.tex` $\rightarrow$ `laporan.pdf`)
Seluruh angka di PDF dibangkitkan otomatis tanpa pengetikan manual pada berkas `.tex`:

| Makro `nilai.tex` | Sumber di `hasil/stat.json` | Sumber Kueri SQL |
| :--- | :--- | :--- |
| `\TotalDiterima`, `\TotalDitolak`, `\TotalDuplikat`, `\LajuPenolakan` | `kelompok_1_penerimaan.*` | `01_penerimaan.sql` |
| `\RataDaringPersen`, `\DurasiJendelaDetik` | `kelompok_2_ketersediaan.*` | `02_ketersediaan.sql` |
| `\JumlahSampelInf`, `\InfMin`..`\InfMax`, `\SebaranLabelTeks` | `kelompok_3_inferensi.*` | `03_inferensi.sql` |
| `\LatMedian`, `\LatPFive`, `\LatMax` | `kelompok_4_latensi.*` | `04_latensi.sql` |
| `\OtaSasaran`, `\OtaBerhasil`, `\OtaGagal`, `\OtaRollback` | `kelompok_5_ota.*` | `05_ota.sql` |
| `\UjiPValue`, `\UjiPHolm`, `\UjiCliffsDelta`, `\UjiCIBawah`, `\UjiCIAtas` | `kelompok_6_pembandingan.*` | `06_pembandingan.sql` |

---

## 5. Daftar Fitur yang Belum Selesai / Bergantung pada Kelas 5A
- Integrasi lapangan langsung dengan perangkat keras fisik Kelas 5A (`esp32-node-*`) menunggu sesi uji bersama `I1`–`I6` dan penandatanganan Berita Acara.
- Konfigurasi TLS Mosquitto produksi (`8883`) disiapkan pada `platform/broker/mosquitto.conf` (memerlukan sertifikat lab saat deployment bersama).

---

## 6. Butir Bertanda `[PERLU VERIFIKASI]`
- `[PERLU VERIFIKASI]` Uji integrasi fisik `I1` (sinkronisasi kontrak v1.0 pada broker uji bersama 5A).
- `[PERLU VERIFIKASI]` Uji integrasi fisik `I2` (telemetri nyata & putus jaringan perangkat 5A).
- `[PERLU VERIFIKASI]` Uji integrasi fisik `I3` & `I4` (OTA nyata & rollback bootloader ESP32 5A).
- `[PERLU VERIFIKASI]` Uji integrasi fisik `I5` & `I6` (laporan akhir dari data sesi lapangan nyata).

---

## 7. Pernyataan Bebas Kredensial
Repositori, kode sumber, dan arsip penyerahan ini **bebas dari kredensial, kata sandi, token akses, maupun kunci privat asli**. Seluruh parameter rahasia dipisahkan ke `.env` (mengacu pada `.env.contoh`) yang dikecualikan melalui `.gitignore` dan diverifikasi otomatis oleh uji `T-SEC-04`.
