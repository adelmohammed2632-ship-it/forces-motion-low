# توليد ملفات صوت الراوي mp3 مجانا على اللابتوب (يحتاج إنترنت)
# التثبيت مرة واحدة:  pip install edge-tts
# التشغيل من داخل هذا المجلد:  python make_audio.py
import json, subprocess
VOICE = "ar-SA-ZariyahNeural"   # صوت أنثوي سعودي واضح، وبديله ar-BH-LailaNeural
for r in json.load(open("narration.json", encoding="utf-8")):
    subprocess.run(["edge-tts", "--voice", VOICE, "--rate", "-10%", "--text", r["text"], "--write-media", r["id"] + ".mp3"], check=True)
    print("done", r["id"])
