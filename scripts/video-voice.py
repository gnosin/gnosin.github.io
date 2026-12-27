# Διαβάζει προτάσεις με συνθετική φωνή και γράφει ένα αρχείο ήχου για την καθεμία. Το καλεί το video.mjs και του
# δίνει στην είσοδο { "lang": "el", "voice": "F1", "speed": 1, "steps": 12, "level": 0.145, "lines": [{ "text": "…", "file": "….wav" }, …] }.
#
# Η φωνή είναι το Supertonic 3 (pip install supertonic==1.3.1). Τρέχει στον υπολογιστή, χωρίς λογαριασμό και χωρίς κόστος.
# Το μοντέλο, περίπου 400 MB, κατεβαίνει την πρώτη φορά.
import json
import os
import sys

import numpy as np
import soundfile
from numpy.lib.stride_tricks import sliding_window_view
from supertonic import TTS

QUIET = 0.01  # Κάτω από αυτό δεν ακούγεται κάτι.
PEAK = 0.85  # Ως εδώ φτάνει ο πιο δυνατός ήχος, για να μην παραμορφώνεται.


def tidy(sound, rate, level):
    """Κόβει τη σιωπή στις άκρες και φέρνει όλες τις προτάσεις στην ίδια ένταση."""
    sound = sound / np.abs(sound).max()
    heard = np.flatnonzero(np.abs(sound) > QUIET)
    room = int(0.05 * rate)
    sound = sound[max(0, heard[0] - room) : heard[-1] + room]
    sound = sound * level / np.sqrt(np.mean(sound[np.abs(sound) > QUIET] ** 2))

    # Γύρω από κάθε κορυφή που ξεπερνά το PEAK ο ήχος χαμηλώνει ομαλά, για λίγα χιλιοστά του δευτερολέπτου.
    side = int(0.004 * rate)
    size = 2 * side + 1
    gain = PEAK / np.maximum(np.abs(sound), PEAK)
    gain = sliding_window_view(np.pad(gain, 2 * side, constant_values=1), size).min(axis=1)
    return sound * np.convolve(gain, np.full(size, 1 / size), mode="valid")


job = json.loads(sys.stdin.buffer.read())
tts = TTS()
style = tts.get_voice_style(voice_name=job["voice"])
for number, line in enumerate(job["lines"], 1):
    # Με την ίδια αρχή των τυχαίων αριθμών, η ίδια πρόταση ακούγεται κάθε φορά ίδια.
    np.random.seed(7)
    sound, _ = tts.synthesize(line["text"], voice_style=style, lang=job["lang"], total_steps=job["steps"], speed=job["speed"])
    # Το όνομα μπαίνει στο τέλος, ώστε αν κοπεί στη μέση να μη μείνει μισό αρχείο.
    soundfile.write(line["file"] + ".part", tidy(np.ravel(sound), tts.sample_rate, job["level"]), tts.sample_rate, format="WAV", subtype="PCM_16")
    os.replace(line["file"] + ".part", line["file"])
    print(f"  {number}/{len(job['lines'])}  {line['text']}", flush=True)
