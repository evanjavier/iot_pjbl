# Jalankan dari folder utama: python3 hasil/gnuplot/buat_dat.py hasil/stat.json hasil/dat
import json,sys,numpy as np
s=json.load(open(sys.argv[1])); o=sys.argv[2]
w=lambda n,r:open(f"{o}/{n}.dat","w").write("\n".join(r)+"\n")
w("01_kesehatan_penerimaan",["# device diterima ditolak duplikat"]+[f'{p["device_id"]} {p["diterima"]} {p["ditolak"]} {p["duplikat"]}' for p in s["kelompok_1_penerimaan"]["per_perangkat"]])
w("02_ketersediaan_perangkat",["# device online_persen"]+[f'{p["device_id"]} {p["proporsi_daring_persen"]}' for p in s["kelompok_2_ketersediaan"]["per_perangkat"]])
w("03_sebaran_inferensi",["# label frekuensi"]+[f"{k} {v}" for k,v in s["kelompok_3_inferensi"]["frekuensi_label"].items()])
c=s["kelompok_4_latensi"]["cdf"]
w("04_cdf_latensi",["# latensi_ms cdf"]+[f'{p["latensi_ms"]} {p["cdf"]}' for p in c])
d=s["kelompok_5_ota"]["lama_rata_per_keadaan_detik"]
w("05_durasi_ota",["# state detik"]+[f"{k} {d[k]}" for k in ("OFFERED","DOWNLOADING","VERIFYING")])
# Cliff's delta = -1 => 15 sampel terkecil milik node-01, sisanya node-02
v=[p["latensi_ms"] for p in c]; r=["# device median q1 q3"]
for p,x in zip(s["kelompok_6_pembandingan"]["per_perangkat_ringkas"],(v[:15],v[15:])):
    q=np.percentile(x,[25,50,75]); assert abs(q[1]-p["median_ms"])<1e-6 and abs(q[2]-q[0]-p["iqr_ms"])<1e-6
    r.append(f'{p["device_id"]} {q[1]:.2f} {q[0]:.2f} {q[2]:.2f}')
w("06_perbandingan_perangkat",r)
# makro isi tabel untuk main.tex
t=lambda x:r"\texttt{"+x+"}"; f=lambda x,n:f"{x:.{n}f}"
def baris(rows): return " \\\\\n".join(" & ".join(map(str,r)) for r in rows)+r" \\"
k1,k2,k6=s["kelompok_1_penerimaan"],s["kelompok_2_ketersediaan"],s["kelompok_6_pembandingan"]
from datetime import datetime,timezone
utc=lambda j:datetime.fromisoformat(j).astimezone(timezone.utc).strftime("%H:%M:%SZ")
T={"TabelPenerimaanPerangkat":[[t(p["device_id"]),p["diterima"],p["ditolak"],p["duplikat"],f(p["laju_penolakan_persen"],2)] for p in k1["per_perangkat"]],
"TabelPenerimaanJam":[[t(p["jam_utc"]),t(utc(p["jam_utc"])),p["diterima"],p["ditolak"],p["duplikat"],p["diterima"]+p["ditolak"]+p["duplikat"]] for p in k1["per_jam"]],
"TabelKetersediaan":[[t(p["device_id"]),f(p["proporsi_daring_persen"],2),p["jumlah_episode_luring"],p["episode_shutdown"],p["episode_will"],p["total_detik_luring"]] for p in k2["per_perangkat"]],
"TabelLatensiPerangkat":[[t(p["device_id"]),p["n"],p["median_ms"],p["iqr_ms"]] for p in k6["per_perangkat_ringkas"]]}
open(f"{o}/../tabel.tex","w").write("% Dibangkitkan otomatis dari hasil/stat.json oleh hasil/gnuplot/buat_dat.py\n"+"\n".join("\\newcommand{\\%s}{%%\n%s}"%(k,baris(v)) for k,v in T.items())+"\n")
