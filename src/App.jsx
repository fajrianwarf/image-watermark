import React, { useEffect, useMemo, useRef, useState } from "react";
import moment from "moment";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  Radio,
  RadioGroup,
  FormControl,
  Slider,
  Select,
  MenuItem,
  InputLabel,
  Alert,
  Container,
  Grid
} from "@mui/material";
import InfoOutlineIcon from "@mui/icons-material/InfoOutline";

import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { applyWatermarkToDataUrl } from "./utils";

const FONT_OPTIONS = [
  "Arial",
  "Helvetica",
  "Times New Roman",
  "Courier New",
  "Inter",
];


function App() {
  const [watermarkText, setWatermarkText] = useState("-");
  const [watermarkDate, setWatermarkDate] = useState(moment());
  const [pattern, setPattern] = useState("diagonal");
  const [fontFamily, setFontFamily] = useState("Arial");
  const [fontColor, setFontColor] = useState("#E5E7EB");
  const [density, setDensity] = useState(60);
  const [opacity, setOpacity] = useState(40);
  const [showPreviewWatermark, setShowPreviewWatermark] = useState(true);

  const [fileName, setFileName] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null); // original image data URL
  const [watermarkedUrl, setWatermarkedUrl] = useState(null); // watermarked data URL
  const [isWatermarking, setIsWatermarking] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const fileInputRef = useRef(null);

  const dateText = useMemo(() => {
    if (!watermarkDate || !moment.isMoment(watermarkDate) || !watermarkDate.isValid()) return "";
    return watermarkDate.format("DD MMMM YYYY");
  }, [watermarkDate]);

  const watermarkLines = useMemo(() => {
    const t = (watermarkText || "").trim();
    const lines = [];
    if (t) lines.push(t);
    if (dateText) lines.push(dateText);
    return lines;
  }, [watermarkText, dateText]);

  // helper: load image for both browse & drag/drop
  const loadFile = (file) => {
    setErrorMsg("");
    if (!file) return;

    if (!file.type?.startsWith("image/")) {
      setErrorMsg("File harus berupa gambar (PNG/JPG/WebP).");
      return;
    }

    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreviewUrl(ev.target.result); // original base64
    };
    reader.onerror = () => setErrorMsg("Gagal membaca file. Coba ulangi.");
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    loadFile(file);
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // allow drop
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    loadFile(file);
  };

  // Auto-generate watermarked preview whenever inputs change (when enabled)
  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (!previewUrl || !showPreviewWatermark) {
        setWatermarkedUrl(null);
        return;
      }

      setIsWatermarking(true);
      try {
        const wm = await applyWatermarkToDataUrl(previewUrl, {
          watermarkLines,
          pattern,
          fontFamily,
          fontColor,
          opacity,
          density,
        });
        if (!cancelled) setWatermarkedUrl(wm);
      } catch (e) {
        if (!cancelled) setErrorMsg(e?.message || "Gagal membuat watermark.");
      } finally {
        if (!cancelled) setIsWatermarking(false);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [
    previewUrl,
    showPreviewWatermark,
    watermarkLines,
    pattern,
    fontFamily,
    fontColor,
    opacity,
    density,
  ]);

  const displayUrl = showPreviewWatermark && watermarkedUrl ? watermarkedUrl : previewUrl;

  const handleDownload = async () => {
    setErrorMsg("");

    if (!previewUrl) {
      setErrorMsg("Silakan upload gambar terlebih dahulu.");
      return;
    }

    setIsWatermarking(true);
    try {
      const output =
        showPreviewWatermark && watermarkedUrl
          ? watermarkedUrl
          : await applyWatermarkToDataUrl(previewUrl, {
              watermarkLines,
              pattern,
              fontFamily,
              fontColor,
              opacity,
              density,
            });

      const a = document.createElement("a");
      const safeBaseName = (fileName || "dokumen").replace(/\.[^.]+$/, "");
      a.href = output;
      a.download = `${safeBaseName}-watermarked.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      setErrorMsg(e?.message || "Gagal download watermark.");
    } finally {
      setIsWatermarking(false);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterMoment}>
      <Container maxWidth="xl">
        <Typography variant="h5" sx={{ fontWeight: 600, mb: 0.5, mt: 3 }}>
          Proteksi Dokumen Identitas Digital
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
          Tambahkan watermark tujuan &amp; tanggal sebelum mengirim KTP/KK atau
          dokumen pribadi lainnya ke pihak luar
        </Typography>

        {!!errorMsg && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMsg}
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* LEFT */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Paper
                variant="outlined"
                sx={{
                  bgcolor: "#FFFFFF",
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  padding: 2,
                }}
              >
                <InfoOutlineIcon />
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  Aplikasi ini berjalan sepenuhnya di browser Anda, kami tidak
                  menyimpan maupun mengirim data Anda ke server manapun. Semua
                  proses berlangsung hanya di perangkat Anda.
                </Typography>
              </Paper>

              <Paper
                variant="outlined"
                sx={{
                  borderRadius: 2,
                  p: 2,
                  overflow: "hidden",
                  bgcolor: "#FFFFFF",
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                }}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                {/* Drag & drop header */}
                <Box
                  sx={{
                    bgcolor: "#F3F4F6",
                    p: 2,
                    textAlign: "center",
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="body2">
                    Drag &amp; drop dokumen ke sini
                  </Typography>
                  <Typography variant="body2" onClick={handleBrowseClick}>
                    atau&nbsp;
                    <span
                      style={{
                        textDecoration: "underline",
                        color: "blue",
                        cursor: "pointer",
                      }}
                    >
                      Browse file
                    </span>
                  </Typography>
                  <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                  />
                </Box>

                {/* Preview area */}
                <Box
                  sx={{
                    p: 2,
                    height: 330,
                    bgcolor: "#F9FAFB",
                    border: "1px dashed",
                    borderColor: "divider",
                    position: "relative",
                  }}
                >
                  <Box
                    sx={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                    }}
                  >
                    {displayUrl ? (
                      <Box
                        component="img"
                        src={displayUrl}
                        alt={fileName || "Preview"}
                        sx={{
                          maxWidth: "100%",
                          maxHeight: "100%",
                          objectFit: "contain",
                        }}
                      />
                    ) : (
                      <Typography
                        variant="body2"
                        sx={{ color: "text.disabled", textAlign: "center" }}
                      >
                        Image here
                      </Typography>
                    )}
                  </Box>

                  {previewUrl && showPreviewWatermark && isWatermarking && (
                    <Box
                      sx={{
                        position: "absolute",
                        right: 10,
                        bottom: 10,
                        bgcolor: "rgba(255,255,255,0.85)",
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 1,
                        px: 1,
                        py: 0.5,
                      }}
                    >
                      <Typography variant="caption">Applying watermark…</Typography>
                    </Box>
                  )}
                </Box>

                {/* Footer */}
                <Box px={1}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={showPreviewWatermark}
                        onChange={(e) => setShowPreviewWatermark(e.target.checked)}
                      />
                    }
                    label={
                      <Typography variant="body2">
                        Tampilkan watermark di preview
                      </Typography>
                    }
                  />
                </Box>

                <Button
                  variant="contained"
                  fullWidth
                  disabled={!previewUrl || isWatermarking}
                  onClick={handleDownload}
                  sx={{
                    textTransform: "none",
                    py: 1.25,
                    fontWeight: 600,
                    fontSize: 14,
                  }}
                >
                  Download dokumen ber-watermark
                </Button>
              </Paper>
            </Box>
          </Grid>

          {/* RIGHT */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper
              variant="outlined"
              sx={{
                borderRadius: 2,
                p: 2.5,
                bgcolor: "#FFFFFF",
                display: "flex",
                flexDirection: "column",
                gap: 3,
                mb: 2,
              }}
            >
              {/* Teks watermark */}
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  Teks Watermark
                </Typography>

                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  Digunakan untuk:
                </Typography>
                <TextField
                  size="small"
                  fullWidth
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder="institusi"
                />

                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  Tanggal:
                </Typography>

                <DatePicker
                  value={watermarkDate}
                  onChange={(newValue) => setWatermarkDate(newValue)}
                  format="DD MMMM YYYY"
                  slotProps={{
                    textField: {
                      size: "small",
                      fullWidth: true,
                    },
                  }}
                />
              </Box>
            </Paper>

            <Paper
              variant="outlined"
              sx={{
                borderRadius: 2,
                p: 2.5,
                bgcolor: "#FFFFFF",
                display: "flex",
                flexDirection: "column",
                gap: 3,
              }}
            >
              {/* Gaya watermark */}
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  Gaya Watermark
                </Typography>

                <FormControl component="fieldset" sx={{ mb: 1.5 }}>
                  <RadioGroup value={pattern} onChange={(e) => setPattern(e.target.value)}>
                    <FormControlLabel
                      value="diagonal"
                      control={<Radio size="small" />}
                      label={<Typography variant="body2">Pola diagonal</Typography>}
                    />
                    <FormControlLabel
                      value="single-line"
                      control={<Radio size="small" />}
                      label={<Typography variant="body2">Satu baris di tengah</Typography>}
                    />
                  </RadioGroup>
                </FormControl>

                <FormControl fullWidth size="small" sx={{ mb: 1.5 }}>
                  <InputLabel id="font-family-label">Jenis font</InputLabel>
                  <Select
                    labelId="font-family-label"
                    label="Jenis font"
                    value={fontFamily}
                    onChange={(e) => setFontFamily(e.target.value)}
                  >
                    {FONT_OPTIONS.map((f) => (
                      <MenuItem key={f} value={f} sx={{ fontFamily: f }}>
                        {f}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    Warna font:
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box
                      component="input"
                      type="color"
                      value={fontColor}
                      onChange={(e) => setFontColor(e.target.value)}
                      sx={{
                        width: 40,
                        height: 32,
                        p: 0,
                        borderRadius: 1,
                        border: "1px solid",
                        borderColor: "divider",
                        bgcolor: "transparent",
                        cursor: "pointer",
                      }}
                    />
                    <TextField
                      size="small"
                      value={fontColor}
                      onChange={(e) => setFontColor(e.target.value)}
                      sx={{ width: 120 }}
                    />
                  </Box>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    Kerapatan pola:
                  </Typography>
                  <Slider
                    value={density}
                    onChange={(_, val) => setDensity(val)}
                    aria-label="Kerapatan pola"
                  />
                </Box>

                <Box>
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    Opasitas:
                  </Typography>
                  <Slider
                    value={opacity}
                    onChange={(_, val) => setOpacity(val)}
                    aria-label="Opasitas"
                  />
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </LocalizationProvider>
  );
}

export default App;
