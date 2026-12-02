#!/usr/bin/env python3
"""Ostrożna minifikacja CSS dla strony Iwantex.

Nie zmienia kolejności reguł ani wartości — usuwa wyłącznie komentarze
i zbędne białe znaki. Zachowuje spacje tam, gdzie mają znaczenie:
  * wewnątrz łańcuchów ("...", '...'),
  * spację potomka (".a .b" nie staje się ".a.b"),
  * spacje wokół operatorów w calc().

Użycie: python3 tools/minify-css.py styles.css extras.css
Wynik: styles.min.css, extras.min.css
"""

import sys
from pathlib import Path

# Znaki, przy których spacja jest zbędna z obu stron.
TIGHT = set("{};,")
# Po tych znakach spacja też jest zbędna (ale nie przed nimi — ".a :hover"
# musi zachować spację, inaczej zmieni się znaczenie selektora).
TIGHT_AFTER = set(":")


def minify(css: str) -> str:
    out: list[str] = []
    i = 0
    n = len(css)
    pending_space = False

    def last() -> str:
        return out[-1] if out else ""

    while i < n:
        ch = css[i]

        # Komentarz — pomijamy w całości.
        if ch == "/" and i + 1 < n and css[i + 1] == "*":
            end = css.find("*/", i + 2)
            i = n if end == -1 else end + 2
            # komentarz rozdziela tokeny, więc zostawiamy pojedynczą spację
            pending_space = True
            continue

        # Łańcuch — kopiujemy bez zmian.
        if ch in "\"'":
            if pending_space and last() and last() not in TIGHT:
                out.append(" ")
            pending_space = False
            quote = ch
            out.append(ch)
            i += 1
            while i < n:
                c = css[i]
                out.append(c)
                if c == "\\" and i + 1 < n:
                    out.append(css[i + 1])
                    i += 2
                    continue
                i += 1
                if c == quote:
                    break
            continue

        # Białe znaki — odkładamy decyzję, aż zobaczymy następny znak.
        if ch.isspace():
            pending_space = True
            i += 1
            continue

        if pending_space:
            pending_space = False
            prev = last()
            if prev and prev not in TIGHT and prev not in TIGHT_AFTER and ch not in TIGHT:
                out.append(" ")

        out.append(ch)
        i += 1

    return "".join(out)


def main() -> int:
    targets = sys.argv[1:] or ["styles.css", "extras.css"]
    for name in targets:
        src = Path(name)
        if not src.exists():
            print(f"pominięto (brak pliku): {name}")
            continue
        original = src.read_text(encoding="utf-8")
        result = minify(original)
        dst = src.with_suffix(".min.css")
        dst.write_text(result, encoding="utf-8")

        # Minifikacja nie może zmienić struktury pliku — porównujemy licznik
        # klamr wejścia i wyjścia (źródła mają własne, znane braki).
        if (original.count("{"), original.count("}")) != (result.count("{"), result.count("}")):
            print(f"BŁĄD: minifikacja zmieniła strukturę {dst.name}")
            return 1
        if original.count("{") != original.count("}"):
            delta = original.count("{") - original.count("}")
            print(f"uwaga: {src.name} ma {delta} niedomkniętych bloków (stan wyjściowy, nie zmieniony)")

        before = len(original.encode("utf-8"))
        after = len(result.encode("utf-8"))
        print(
            f"{src.name:14s} {before/1024:6.1f} KB -> {dst.name} {after/1024:6.1f} KB "
            f"(-{100 * (1 - after / before):4.1f}%, oszczędność {(before - after)/1024:5.1f} KB)"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
