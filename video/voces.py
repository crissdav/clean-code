# Sintetiza textos con una voz neuronal de Microsoft Edge (edge-tts): un archivo MP3 por trabajo.
# Lo llaman generarVoces.mjs y generarVozVertical.mjs con un JSON de trabajos:
# [{ "id", "voz", "velocidad", "texto", "limites"? }]. Con "limites": true también guarda
# <id>.json con el inicio y la duración (en segundos) de cada oración, para los subtítulos.
# Requiere internet y "pip install edge-tts". El texto se envía al servicio de voz de Microsoft.
import asyncio
import json
import sys
from pathlib import Path

import edge_tts

TICKS_POR_SEGUNDO = 10_000_000  # edge-tts mide el tiempo en unidades de 100 ns


async def sintetizar_uno(trabajo, carpeta):
    voz = edge_tts.Communicate(trabajo["texto"], trabajo["voz"], rate=trabajo["velocidad"])
    audio = bytearray()
    oraciones = []
    async for parte in voz.stream():
        if parte["type"] == "audio":
            audio.extend(parte["data"])
        elif parte["type"] == "SentenceBoundary":
            oraciones.append(
                {
                    "inicio": parte["offset"] / TICKS_POR_SEGUNDO,
                    "duracion": parte["duration"] / TICKS_POR_SEGUNDO,
                    "texto": parte["text"],
                }
            )
    (carpeta / f"{trabajo['id']}.mp3").write_bytes(bytes(audio))
    if trabajo.get("limites"):
        (carpeta / f"{trabajo['id']}.json").write_text(json.dumps(oraciones), encoding="utf-8")


async def sintetizar(trabajos, carpeta):
    for trabajo in trabajos:
        for intento in range(3):
            try:
                await sintetizar_uno(trabajo, carpeta)
                break
            except Exception:
                if intento == 2:
                    raise
                await asyncio.sleep(2)
        print(f"  {trabajo['id']}", flush=True)


if __name__ == "__main__":
    ruta_trabajos, ruta_carpeta = sys.argv[1], Path(sys.argv[2])
    asyncio.run(sintetizar(json.loads(Path(ruta_trabajos).read_text(encoding="utf-8")), ruta_carpeta))
