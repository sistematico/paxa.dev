# /// script
# requires-python = "==3.12.*"
# dependencies = ["voxcpm", "torch==2.9.*", "torchaudio==2.9.*", "transformers", "soundfile", "scipy"]
# ///
"""Generates the Portuguese home page narration with VoxCPM2 (NVIDIA GPU, ~8 GB).

    uv run scripts/narration.py [seed]

Another seed gives another voice. Every block is transcribed back by Whisper
and re-recorded until the words match. /audio is cached for a year, so publish
under a NEW name, set it in src/data/narration.json and then run
scripts/narration-timings.py:

    ffmpeg -i narration.wav -af "highpass=f=60,loudnorm=I=-17:TP=-1.5:LRA=7" \\
      -ar 48000 -ac 1 -b:a 96k public/audio/narracao-pt-v3.mp3
"""
import difflib
import os
import re
import sys
import tempfile

import numpy as np
import soundfile as sf
import torch
from scipy.signal import resample_poly
from transformers import pipeline
from voxcpm import VoxCPM

# Local folders can be used instead of downloading the models again
TTS = os.environ.get("TTS_MODEL", "openbmb/VoxCPM2")
ASR = os.environ.get("ASR_MODEL", "openai/whisper-large-v3-turbo")

# Same words as the page, with years spelled out
TEXT = [
    "Onde o código encontra o deserto digital.",
    "Como um nômade digital, atravessando as dunas infinitas da web desde mil novecentos e noventa e sete, transformo linhas de código em oásis de funcionalidade.",
    "Há mais de três décadas, navego pelos desertos do Linux, desde mil novecentos e noventa e nove, dominando tempestades de servidores e arquitetando caravanas de aplicações que cruzam do frontend ao backend sem perder uma gota de performance.",
    "Minha jornada através das areias tecnológicas me fez mestre em TypeScript, React, Go, Next.js, Vue, Svelte, Astro, e guardião de segredos em Docker, Git, Node.js e {bun}.",
    "Como um verdadeiro Paxá do código, comando meus domínios com Shell Script, Python, e até mesmo exploro as terras de Rust e Go.",
    "Neste oásis digital, você encontrará tesouros escondidos: snippets preciosos como especiarias raras, projetos que brilham como estrelas no céu noturno do deserto, e conhecimentos ancestrais, bem, desde os anos dois mil, sobre administração de sistemas e desenvolvimento web.",
    "Bem-vindo à tenda digital do Paxá, onde cada linha de código conta uma história.",
]
# Pause after each block, in seconds
GAP = [0.9, 0.7, 0.7, 0.45, 0.7, 0.8, 0.0]
# "Bun" is misread as written; each take tries another spelling
BUN = ["Bãn", "Ban", "Bun", "Bân"]

VOICE = (
    "(Homem brasileiro de cinquenta anos, sotaque de São Paulo, voz grave, quente "
    "e aveludada, conversando com calma, natural e próximo do microfone)"
)
# Sample line that defines the voice reused in every block
SAMPLE = "Senta aqui perto do fogo, que eu vou te contar uma história. Já faz muito tempo que eu ando por esse deserto, e ainda hoje ele me surpreende."

SAME = {
    "mil novecentos e noventa e sete": "1997",
    "mil novecentos e noventa e nove": "1999",
    "dois mil": "2000",
    "front end": "frontend",
    "back end": "backend",
    "shellscript": "shell script",
    "pachá": "paxá",
}


def words(text):
    text = text.lower().replace("-", " ").replace(".", " ")
    for a, b in SAME.items():
        text = text.replace(a, b)
    found = re.sub(r"[^\w ]", " ", text).split()
    return ["bun" if w in ("ban", "bân", "bãn", "bã") else w for w in found]


def trim(wav, sr):
    loud = np.where(np.abs(wav) > 0.012)[0]
    wav = wav[max(0, loud[0] - int(0.04 * sr)) : loud[-1] + int(0.12 * sr)].copy()
    fade = int(0.012 * sr)
    wav[:fade] *= np.linspace(0, 1, fade)
    wav[-fade:] *= np.linspace(1, 0, fade)
    return wav


tts = VoxCPM.from_pretrained(TTS, load_denoiser=False)
sr = tts.tts_model.sample_rate
asr = pipeline(
    "automatic-speech-recognition", model=ASR, dtype=torch.float16, device="cuda:0"
)

torch.manual_seed(int(sys.argv[1]) if len(sys.argv) > 1 else 1)
sample = os.path.join(tempfile.mkdtemp(), "sample.wav")
sf.write(
    sample, tts.generate(text=VOICE + SAMPLE, cfg_value=2.0, inference_timesteps=15), sr
)

parts = []
for i, (text, gap) in enumerate(zip(TEXT, GAP)):
    best = (-1.0, None, "")
    for take, bun in enumerate(BUN):
        torch.manual_seed(100 * take + i)
        wav = tts.generate(
            text=text.replace("{bun}", bun),
            prompt_wav_path=sample,
            prompt_text=SAMPLE,
            reference_wav_path=sample,
            cfg_value=2.0,
            inference_timesteps=20,
        )
        heard = asr(
            resample_poly(wav, 1, sr // 16000).astype(np.float32),
            generate_kwargs={"language": "pt", "task": "transcribe"},
        )["text"]
        expected = words(text.replace("{bun}", "Bun"))
        score = difflib.SequenceMatcher(None, expected, words(heard), False).ratio()
        if score > best[0]:
            best = (score, wav, heard)
        if score == 1:
            break
    print(f"{i + 1}/{len(TEXT)} match {best[0]:.0%}", "" if best[0] == 1 else best[2])
    parts += [trim(best[1], sr), np.zeros(int(gap * sr), np.float32)]

sf.write("narration.wav", np.concatenate(parts), sr)
