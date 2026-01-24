# Proteksi Dokumen Identitas Digital

Aplikasi web untuk menambahkan watermark pada dokumen identitas digital (misalnya KTP, KK, kartu pelajar) sebelum dikirim ke pihak lain.  
Dibangun dengan **React** dan **HTML5 Canvas** dengan pemrosesan **sepenuhnya di sisi browser** (client-side only).

> ⚠️ Privasi: Aplikasi ini **tidak menyimpan file di database** dan **tidak mengirim data ke server mana pun**.  
> Semua proses watermarking dilakukan di perangkat pengguna.

---

## ✨ Fitur Utama

- **Upload fleksibel**
  - Drag & drop atau klik *Browse file*.
  - Bisa ganti dokumen kapan saja.

- **Mode watermark**
  1. **Pola diagonal (default)**  
     Teks watermark diulang secara diagonal seperti pattern, cocok untuk proteksi menyeluruh.
  2. **Satu baris di tengah**  
     Watermark sederhana di tengah dokumen.

- **Teks dinamis**
  - Template teks: `digunakan untuk <entity> pada tgl <date>`.
  - Input `entity` (misal: *Bank ABC*, *HRD PT XYZ*).
  - Input `date` (otomatis hari ini, bisa diubah).

- **Pengaturan tampilan**
  - Kerapatan pattern diagonal.
  - Opacity (transparansi) watermark.
  - Font family (Arial/Helvetica/Times New Roman), ukuran, warna, outline.

- **Preview interaktif**
  - Lihat dokumen dengan/ tanpa watermark.
  - Semua perubahan langsung terlihat di preview.

- **Download hasil**
  - Dokumen hasil watermark dapat diunduh sebagai gambar (PNG/JPEG).

---

## 🛠️ Teknologi

- [React](https://react.dev/)
- HTML5 Canvas (`CanvasRenderingContext2D`)
- JavaScript
- Vite (dev server & build)

---

## 🚀 Cara Menjalankan Secara Lokal

```bash
# clone repo
git clone https://github.com/fajrianwarf/image-watermark.git
cd image-watermark

# install dependencies
npm install

# jalanin di mode development
npm run dev

# build untuk production
npm run build
```
## 📚 Dokumen Pendukung
  - [Proposal ICT Literacy](./docs/proposal.pdf) – Proposal awal proyek (latar belakang, metode, jadwal).
  - [Figma](https://www.figma.com/design/vOjtpnf7OJFy38JBvtIGsO/UTS-ICT-Literacy?node-id=1-4&t=qxqcsVPPIg1marWK-1)
