# ============================================================
# BOLO Sinau - Generator Paket Audio AI Statis untuk GitHub
# Membaca data-misi.js -> Unduh Audio Gemini -> Simpan ke audio/
# Fitur: Auto-Resume, Auto-Retry 429, Auto-MP3 (jika ada ffmpeg)
# ============================================================

import base64
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

# ---------------- PENGATURAN UTAMA ----------------
# Karakter suara yang ingin ditanam di GitHub (rekomendasi: 1-2 suara saja)
# Pilihan: "Kore", "Leda", "Puck", "Orus", "Zephyr", "Aoede", "Fenrir", "Charon"
VOICES_TO_BUILD = ["Kore"]

# Daftar nama anak agar sapaan & pujian kuis ikut ter-generate
DAFTAR_NAMA_ANAK = ["Azki", "Affan"]

# Jeda normal antar request (detik) agar ramah kuota per menit Gemini
DELAY_SECONDS = 2.6
RETRY_429_WAIT = 65

ROOT_DIR = Path(__file__).resolve().parent
DATA_MISI_PATH = ROOT_DIR / "data-misi.js"
AUDIO_DIR = ROOT_DIR / "audio"
MANIFEST_PATH = AUDIO_DIR / "manifest.json"
HAS_FFMPEG = shutil.which("ffmpeg") is not None

VOICE_PREFIX = {
    "Fenrir": "Bacakan dengan suara paman beruang yang ramah, hangat, dan lucu untuk anak: ",
    "Puck": "Bacakan dengan suara robot pintar yang ceria dan seru untuk anak: ",
    "Kore": "Bacakan dengan suara kakak perempuan yang ceria, lembut, dan semangat untuk anak: ",
    "Aoede": "Bacakan dengan suara ibu peri yang lembut dan ajaib untuk anak: ",
    "Leda": "Bacakan dengan intonasi bunda pendongeng yang ramah dan menyenangkan: ",
    "Orus": "Bacakan dengan suara kakak petualang yang enerjik dan ramah anak: ",
    "Zephyr": "Bacakan dengan suara kakek bijak yang sabar dan hangat: ",
    "Charon": "Bacakan dengan suara ksatria yang gagah namun ramah untuk anak: ",
}

BALLOON_TARGETS = [
    "A", "I", "U", "E", "O",
    "BA", "BI", "BU", "CA", "CI", "CU", "DA", "DI", "DU", "GA", "GI", "GU",
    "KA", "KI", "KU", "LA", "LI", "LU", "MA", "MI", "MU", "NA", "NI", "NU",
    "PA", "PI", "PU", "RA", "RO", "RU", "SA", "SI", "SU", "TA", "TI", "TO",
    "BACA", "BUKU", "MATA", "KAKI", "NASI", "SUSU", "SAPI", "ROTI",
    "TOPI", "DADU", "KUDA", "BOLA", "GIGI", "GULA", "PITA", "JARI",
    "RUSA", "TALI", "MEJA", "LABU",
]

STUDIO_READ_TEXTS = [
    "BACA BUKU", "MATA KAKI", "SAPI SUSU", "ROTI MADU",
    "BOLA BIRU", "KUDA LARI", "TOPI BARU", "NASI TAHU",
    "MAKAN NASI", "MINUM SUSU", "BUNGA MAWAR", "BURUNG TERBANG",
    "NYANYI LAGU", "BEBEK BERENANG", "PISANG KUNING", "PENSIL WARNA",
    "Ini buku Budi. Budi suka baca buku.",
    "Ibu masak nasi di dapur. Nasi ibu enak sekali.",
    "Kucing Budi lucu. Kucing suka makan ikan.",
    "Pagi ini hari cerah. Ayah dan Budi main bola.",
    "Saya pintar membaca. Membaca buku itu sangat seru.",
]


def load_missions():
    """Membaca array window.MISI_30_HARI dari data-misi.js."""
    if not DATA_MISI_PATH.exists():
        raise FileNotFoundError(f"File tidak ditemukan: {DATA_MISI_PATH}")

    # Cara 1: Coba pakai Node.js jika tersedia di PC (paling akurat)
    if shutil.which("node"):
        cmd = [
            "node",
            "-e",
            "const fs=require('fs'); const window={}; "
            "eval(fs.readFileSync(process.argv[1],'utf8')); "
            "process.stdout.write(JSON.stringify(window.MISI_30_HARI));",
            str(DATA_MISI_PATH),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8")
        if res.returncode == 0 and res.stdout.strip():
            return json.loads(res.stdout)

    # Cara 2: Parser murni Python (jika Node.js tidak ada)
    raw = DATA_MISI_PATH.read_text(encoding="utf-8")
    start = raw.find("[")
    end = raw.rfind("]")
    js_arr = raw[start : end + 1]

    # Hapus komentar // di luar tanda kutip
    js_arr = re.sub(
        r'("(?:\\.|[^"\\])*")|//[^\n]*',
        lambda m: m.group(1) if m.group(1) else "",
        js_arr,
    )
    # Beri tanda kutip pada nama properti JS yang belum dikutip
    js_arr = re.sub(
        r'("(?:\\.|[^"\\])*")|([\{,]\s*)([A-Za-z_][A-Za-z0-9_]*)(\s*:)',
        lambda m: m.group(1) if m.group(1) else f'{m.group(2)}"{m.group(3)}"{m.group(4)}',
        js_arr,
    )
    # Hapus trailing comma sebelum ] atau }
    js_arr = re.sub(r",(\s*[\]\}])", r"\1", js_arr)
    return json.loads(js_arr)


def collect_all_texts(missions):
    """Kumpulkan seluruh kalimat unik Belajar + Latihan + Ujian + Sapaan."""
    ordered = []
    seen = set()

    def add(txt):
        if txt and txt not in seen:
            seen.add(txt)
            ordered.append(txt)

    # 1. Sapaan & pujian profil anak
    add("Ayo coba lagi, pasti bisa!")
    for nama in DAFTAR_NAMA_ANAK:
        n = nama.strip()
        if n:
            add(f"Halo {n}! Selamat datang di Bolo Sinau! Ayo kita belajar membaca bersama!")
            add(f"Halo {n}! Selamat datang di Bolo Sinau!")
            add(f"Hore! Jawabanmu benar {n}! Hebat!")

    # 2. Misi 30 Hari (Belajar)
    for day in missions:
        for act in day.get("aktivitas", []):
            tipe = act.get("tipe")
            if tipe in ("fonem", "suara-gambar"):
                add(act.get("audioText") or f"Ini huruf {act.get('huruf')}. {act.get('kata')}.")
            elif tipe == "blending":
                add(act.get("audioHasil") or f"Ayo baca bersama: {act.get('hasil')}.")
            elif tipe == "tulis":
                add(f"Ayo menulis {act.get('huruf')}. Ikuti angka dan lampu yang bergerak ya!")
            elif tipe == "tebak":
                add(act.get("soal"))

    # 3. Latihan: Game Balon & Studio Baca + Contoh Pelafalan
    for target in BALLOON_TARGETS:
        add(f"Pecahkan balon {target}!")
    for txt in STUDIO_READ_TEXTS:
        add(txt)
    for day in missions:
        for act in day.get("aktivitas", []):
            tipe = act.get("tipe")
            if tipe in ("fonem", "suara-gambar"):
                add(act.get("kata") or act.get("huruf"))
            elif tipe == "blending":
                add(act.get("hasil"))

    # 4. Mode Ujian Bintang
    add("Manakah tulisan yang cocok dengan gambar ini?")
    add("Sekarang giliran kamu! Bacalah tulisan di layar dengan suara lantang!")
    for day in missions:
        for act in day.get("aktivitas", []):
            tipe = act.get("tipe")
            if tipe == "blending" and act.get("hasil"):
                add(f"Pilih tulisan yang berbunyi: {str(act['hasil']).upper()}")
            elif tipe in ("fonem", "suara-gambar") and act.get("huruf"):
                add(f"Pilih tulisan yang berbunyi: {str(act['huruf']).upper()}")

    return ordered


def fetch_gemini_pcm(api_key, voice_id, text):
    prefix = VOICE_PREFIX.get(voice_id, "Bacakan dengan suara ramah dan jelas untuk anak belajar membaca: ")
    payload = {
        "contents": [{"parts": [{"text": f"{prefix}{text}"}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice_id}}
            },
        },
        "model": "gemini-2.5-flash-preview-tts",
    }
    body = json.dumps(payload).encode("utf-8")

    models = ["gemini-2.5-flash-preview-tts", "gemini-2.5-flash"]
    last_err = None

    for model_name in models:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
        req = urllib.request.Request(
            url,
            data=body,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                inline = data["candidates"][0]["content"]["parts"][0]["inlineData"]
                pcm_bytes = base64.b64decode(inline["data"])
                mime = inline.get("mimeType", "")
                m = re.search(r"rate=(\d+)", mime)
                sample_rate = int(m.group(1)) if m else 24000
                return pcm_bytes, sample_rate
        except urllib.error.HTTPError as e:
            if e.code == 429:
                raise RuntimeError("429")
            last_err = f"HTTP {e.code}"
        except Exception as e:
            last_err = str(e)

    raise RuntimeError(last_err or "Gagal menghubungi Gemini TTS")


def save_audio_file(voice_id, text, pcm_bytes, sample_rate):
    voice_dir = AUDIO_DIR / voice_id
    voice_dir.mkdir(parents=True, exist_ok=True)

    clip_hash = hashlib.md5(f"{voice_id}::{text}".encode("utf-8")).hexdigest()[:12]
    wav_path = voice_dir / f"{clip_hash}.wav"

    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm_bytes)

    if HAS_FFMPEG:
        mp3_path = voice_dir / f"{clip_hash}.mp3"
        conv = subprocess.run(
            ["ffmpeg", "-y", "-i", str(wav_path), "-codec:a", "libmp3lame", "-b:a", "64k", "-ac", "1", str(mp3_path)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if conv.returncode == 0 and mp3_path.exists():
            wav_path.unlink(missing_ok=True)
            return f"audio/{voice_id}/{clip_hash}.mp3"

    return f"audio/{voice_id}/{clip_hash}.wav"


def load_manifest():
    if MANIFEST_PATH.exists():
        try:
            data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                data.setdefault("version", 1)
                data.setdefault("voices", [])
                data.setdefault("clips", {})
                return data
        except Exception:
            pass
    return {"version": 1, "voices": [], "clips": {}}


def save_manifest(manifest):
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )


def main():
    print("=" * 58)
    print("  BOLO Sinau - Generator Paket Audio Statis untuk GitHub")
    print("=" * 58)
    print(f"Format output : {'MP3 (ffmpeg aktif, super ringan!)' if HAS_FFMPEG else 'WAV (ffmpeg tidak ditemukan)'}")
    print(f"Karakter      : {', '.join(VOICES_TO_BUILD)}")
    print(f"Nama anak     : {', '.join(DAFTAR_NAMA_ANAK)}")

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        api_key = input("\nTempel API Key Gemini (tidak disimpan ke kode): ").strip()
    if not api_key:
        print("API Key kosong. Dibatalkan.")
        return

    missions = load_missions()
    all_texts = collect_all_texts(missions)
    manifest = load_manifest()

    print(f"\nTotal teks unik per karakter: {len(all_texts)} audio")

    for voice_id in VOICES_TO_BUILD:
        if voice_id not in manifest["voices"]:
            manifest["voices"].append(voice_id)

        pending = []
        for txt in all_texts:
            key = f"{voice_id}::{txt}"
            rel_path = manifest["clips"].get(key)
            if rel_path and (ROOT_DIR / rel_path).exists():
                continue
            pending.append(txt)

        print(f"\n--- Memproses suara [{voice_id}] | Tersisa: {len(pending)}/{len(all_texts)} ---")
        if not pending:
            print("Semua audio untuk karakter ini sudah lengkap!")
            continue

        for idx, txt in enumerate(pending, start=1):
            key = f"{voice_id}::{txt}"
            short_txt = (txt[:42] + "...") if len(txt) > 45 else txt
            success = False

            for attempt in range(1, 6):
                try:
                    print(f"[{idx}/{len(pending)}] Unduh: {short_txt}", end=" ", flush=True)
                    pcm, sr = fetch_gemini_pcm(api_key, voice_id, txt)
                    rel_file = save_audio_file(voice_id, txt, pcm, sr)
                    manifest["clips"][key] = rel_file
                    save_manifest(manifest)
                    print(f"-> OK ({rel_file})")
                    success = True
                    break
                except RuntimeError as err:
                    if str(err) == "429":
                        print(f"-> Limit per menit (429). Jeda {RETRY_429_WAIT} dtk (percobaan {attempt}/5)...")
                        time.sleep(RETRY_429_WAIT)
                    else:
                        print(f"-> Gagal ({err}). Coba lagi 5 dtk...")
                        time.sleep(5)

            if not success:
                print(f"Melewati sementara: {short_txt} (bisa jalankan ulang skrip nanti)")

            if idx < len(pending):
                time.sleep(DELAY_SECONDS)

    save_manifest(manifest)
    print("\nSELESAI! File audio & audio/manifest.json siap di-Commit & Push ke GitHub.")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nDihentikan sementara. Progres sebelumnya sudah aman tersimpan di audio/manifest.json!")