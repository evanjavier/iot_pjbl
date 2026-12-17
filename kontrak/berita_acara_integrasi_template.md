# Berita Acara Uji Integrasi (Kelas 5A & Kelas 5C)

**Kode Uji:** `I1 / I2 / I3 / I4 / I5 / I6` *(pilih sesuai sesi)*  
**Tanggal & Waktu:** `YYYY-MM-DD HH:MM WIB`  
**Perwakilan Kelas 5A:** `[Nama / NIM]`  
**Perwakilan Kelas 5C:** `[Nama / NIM]`  

## 1. Tujuan Pengujian
- `I1`: Sinkronisasi Kontrak MQTT & OTA v1.0 pada broker uji (M2).
- `I2`: Telemetri ujung ke ujung, 3 keadaan perangkat, dan deduplikasi QoS 1 saat jaringan diputus (M5).
- `I3`: Kampanye OTA sukses ujung ke ujung hingga status `CONFIRMED` dan pembaruan `fw_version` di telemetri (M6).
- `I4`: Uji kegagalan OTA & `ROLLED_BACK` / pencatatan riwayat kampanye gagal (M6).
- `I5`: Pembangkitan laporan PDF otomatis satu perintah dari data integrasi nyata (`synthetic: false`) (M7).
- `I6`: Uji ketahanan & pemulihan sistem penuh (M8).

## 2. Kondisi & Konfigurasi Uji
- Broker MQTT: `host:port` (TLS: Ya/Tidak)
- Tenant & Device ID teruji: `kelas5 / esp32-node-01, ...`
- Versi kontrak: `v1.0`

## 3. Hasil Pengamatan & Bukti
| Butir Uji | Ekspektasi | Hasil Aktual | Status | Berkas Bukti |
| :--- | :--- | :--- | :---: | :--- |
| 1 | ... | ... | LULUS / GAGAL | `hasil/...` |

## 4. Tanda Tangan Persetujuan
- **Perwakilan 5A:** `____________________`
- **Perwakilan 5C:** `____________________`
