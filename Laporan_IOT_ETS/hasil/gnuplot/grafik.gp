# Jalankan dari folder utama: gnuplot hasil/gnuplot/grafik.gp
set terminal pdfcairo size 14cm,7.6cm font "DejaVu Sans,10" noenhanced
set grid ytics lc rgb "#d0d0d0" lt 1 lw 0.6
set border 3 lc rgb "#555555"
set tics nomirror out
set style fill solid 0.9 border lc rgb "#333333"
set boxwidth 0.5
unset key

set output "hasil/gbr/01_kesehatan_penerimaan.pdf"
set title "Ingestion Health per Device"
set xlabel "Device ID"; set ylabel "Jumlah pesan"
set yrange [0:24]; set key top right
set style data histogram; set style histogram clustered gap 1
set boxwidth 0.9
plot "hasil/dat/01_kesehatan_penerimaan.dat" using 2:xtic(1) title "Accepted" lc rgb "#2ca25f", \
  "" using 3 title "Rejected (dead-letter)" lc rgb "#de2d26", \
  "" using 4 title "Duplicate QoS 1" lc rgb "#f0a020", \
  "" using ($0-0.25):2:2 with labels offset 0,0.6 notitle, \
  "" using ($0):3:3 with labels offset 0,0.6 notitle, \
  "" using ($0+0.25):4:4 with labels offset 0,0.6 notitle
unset key; set boxwidth 0.45
set xrange [-0.6:1.6]

set output "hasil/gbr/02_ketersediaan_perangkat.pdf"
set title "Device Availability (Online Time)"
set ylabel "Waktu online (%)"; set yrange [0:115]; set ytics 20
plot "hasil/dat/02_ketersediaan_perangkat.dat" using 0:2:xtic(1) with boxes lc rgb "#4292c6", \
  "" using 0:2:(sprintf("%.2f%%",$2)) with labels offset 0,0.7

set output "hasil/gbr/03_sebaran_inferensi.pdf"
set title "Inference Label Frequency"
set xlabel "Label"; set ylabel "Jumlah sampel"; set yrange [0:25]; set ytics 5
plot "hasil/dat/03_sebaran_inferensi.dat" using 0:2:xtic(1) with boxes lc rgb "#6a6fd0", \
  "" using 0:2:2 with labels offset 0,0.7

set output "hasil/gbr/05_durasi_ota.pdf"
set title "Average Duration per OTA State"
set xlabel "OTA state"; set ylabel "Durasi rata-rata (detik)"; set yrange [0:10]; set ytics 2
set xrange [-0.6:2.6]
plot "hasil/dat/05_durasi_ota.dat" using 0:2:xtic(1) with boxes lc rgb "#35a79c", \
  "" using 0:2:(sprintf("%.1f",$2)) with labels offset 0,0.7

set output "hasil/gbr/06_perbandingan_perangkat.pdf"
set title "Latency Comparison per Device (Median, Q1-Q3)"
set xlabel "Device ID"; set ylabel "Latency (ms)"; set yrange [0:70]; set ytics 10
set xrange [-0.6:1.6]
plot "hasil/dat/06_perbandingan_perangkat.dat" using 0:2:xtic(1) with boxes lc rgb "#9e7bd0", \
  "" using 0:2:3:4 with yerrorbars lc rgb "#222222" lw 1.5 pt 7 ps 0.4, \
  "" using 0:4:(sprintf("%.1f ms",$2)) with labels offset 0,0.8

set output "hasil/gbr/04_cdf_latensi.pdf"
set title "CDF of End-to-End Latency"
set xlabel "Latency (ms)"; set ylabel "F(x)"
set xrange [20:65]; set yrange [0:1.05]; set ytics 0.2; set xtics 5
set grid xtics ytics
plot "hasil/dat/04_cdf_latensi.dat" using 1:2 with linespoints pt 7 ps 0.5 lw 1.5 lc rgb "#2171b5"
