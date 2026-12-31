# /// script
# requires-python = "==3.12.*"
# dependencies = ["torch==2.9.*", "transformers", "numpy"]
# ///
"""Finds when each word of the home page is spoken in the narration audio.

With the site running, after changing the text or the audio:

    uv run scripts/narration-timings.py http://localhost:5173

Reads the [data-narrated] blocks of each page and fills `words` in
src/data/narration.json with one start time, in seconds, per word.
"""

import difflib
import json
import os
import re
import subprocess
import sys
import urllib.request
from html.parser import HTMLParser

import numpy as np
import torch
from transformers import pipeline

ASR = os.environ.get("ASR_MODEL", "openai/whisper-large-v3-turbo")
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
DATA = os.path.join(ROOT, "src/data/narration.json")


class Blocks(HTMLParser):
    """Collects the text of the [data-narrated] elements."""

    def __init__(self):
        super().__init__()
        self.blocks, self.tag, self.depth = [], None, 0

    def handle_starttag(self, tag, attrs):
        if self.tag is None and "data-narrated" in dict(attrs):
            self.tag, self.depth = tag, 1
            self.blocks.append("")
        elif tag == self.tag:
            self.depth += 1

    def handle_endtag(self, tag):
        if tag == self.tag:
            self.depth -= 1
            if not self.depth:
                self.tag = None

    def handle_data(self, data):
        if self.tag:
            self.blocks[-1] += data


def norm(word):
    return re.sub(r"[^\w]", "", word.lower()).replace("pachá", "paxá")


def align(page, heard, end):
    """Start time per page word. Letters are compared instead of words, so it
    does not matter if "Next.js" is heard as "Next JS"."""

    def letters(words):
        return [(char, i) for i, word in enumerate(words) for char in norm(word)]

    ours = letters(page)
    theirs = letters([word for word, _ in heard])
    matcher = difflib.SequenceMatcher(
        None, [c for c, _ in ours], [c for c, _ in theirs], False
    )
    times = [None] * len(page)
    for a, b, size in matcher.get_matching_blocks():
        for k in range(size):
            first = a + k == 0 or ours[a + k - 1][1] != ours[a + k][1]
            if first:
                times[ours[a + k][1]] = heard[theirs[b + k][1]][1]

    # A lone dash is not spoken: it starts together with the next word
    for i in range(len(page) - 2, -1, -1):
        if not norm(page[i]):
            times[i] = times[i + 1]
    missing = [w for w, t in zip(page, times) if t is None]
    print(f"  {len(page)} words, {len(missing)} estimated:", missing)

    times[0] = 0.0
    known = [(i, t) for i, t in enumerate(times) if t is not None] + [(len(page), end)]
    return [
        round(float(np.interp(i, [k for k, _ in known], [t for _, t in known])), 2)
        for i in range(len(page))
    ]


asr = pipeline(
    "automatic-speech-recognition",
    model=ASR,
    dtype=torch.float16,
    device="cuda:0",
    chunk_length_s=30,
)
with open(DATA) as file:
    data = json.load(file)

for locale, entry in data.items():
    print(locale)
    with urllib.request.urlopen(f"{sys.argv[1]}/{locale}") as response:
        parser = Blocks()
        parser.feed(response.read().decode())
    page = " ".join(parser.blocks).split()

    pcm = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", f"{ROOT}/public{entry['src']}"]
        + ["-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    audio = np.frombuffer(pcm, np.float32).copy()
    result = asr(
        audio,
        return_timestamps="word",
        generate_kwargs={"language": locale, "task": "transcribe"},
    )
    heard = [(c["text"].strip(), c["timestamp"][0]) for c in result["chunks"]]
    entry["length"] = round(len(audio) / 16000)
    entry["words"] = align(page, heard, len(audio) / 16000)

with open(DATA, "w") as file:
    # One line per word list keeps the file short
    text = json.dumps(data, indent=2)
    file.write(re.sub(r"\[[^\]]*\]", lambda m: " ".join(m[0].split()), text) + "\n")
