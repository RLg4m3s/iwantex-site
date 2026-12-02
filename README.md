# Iwantex — strona biura rachunkowego (Warszawa)

Statyczna strona (HTML + CSS + JS), wdrażana na Freebuff Sites.

## Struktura

| Ścieżka | Co to jest |
|---|---|
| `index.html` | treść strony, meta SEO, JSON-LD, formularz |
| `styles.css` | style główne (layout, typografia, sekcje) |
| `extras.css` | złoty pasek, formularz, wykres historii, animacje, tło |
| `script.js` | menu, formularz, scrollspy, animacje, odtwarzanie filmów |
| `robots.txt`, `sitemap.xml`, `llms.txt` | SEO i dane dla wyszukiwarek / AI |
| `config.txt` | konfiguracja strony (np. `facebook_url`) — czytana przy ładowaniu |
| `assets/brand/` | logo czarne i białe, oryginał (`logo-source.jpg`), favicon |
| `assets/img/` | zdjęcia galerii, plakaty filmów (`poster-*.jpg`), tekstura złota |
| `assets/video/` | 3 zapętlone filmy 1080p60 (`hero-loop`, `about-loop`, `gallery-loop`) |
| `assets/fonts/` | deklaracje fontów |
| `sites-deploy/` | paczka wdrożeniowa: `manifest.json`, `worker.js`, `public/` |
| `review/screenshots/` | zrzuty weryfikacyjne — nie są częścią strony |

## Podgląd lokalnie

```bash
python3 -m http.server 3000 --bind 0.0.0.0
# http://localhost:3000
```

## Wdrożenie

Skopiuj pliki strony do `sites-deploy/public/` i wyślij `sites-deploy/manifest.json` przez Sites.

```bash
cp index.html styles.css extras.css script.js robots.txt sitemap.xml llms.txt sites-deploy/public/
rm -rf sites-deploy/public/assets && cp -r assets sites-deploy/public/assets
```

## Logo

Logo jest przygotowane z pliku źródłowego `iwantex-logo.jpg` (3000×2076, czarne tło) i przycięte do treści — **1800×809 px, PNG z przezroczystością**. Czarne tło zostało usunięte, a akcenty (kwadrat „i” i linia pod napisem) zachowały firmową czerwień `#e1251b`.

| Plik | Rozmiar | Wersja | Gdzie jest użyte |
|---|---|---|---|
| `assets/brand/iwantex-logo.png` | 1800×809, PNG z przezroczystością | ciemny napis | jasne tło: nagłówek, pieczątki na zdjęciach, sekcje |
| `assets/brand/iwantex-logo-white.png` | 1800×809, PNG z przezroczystością | biały napis | zapas na ciemne tło (obecnie nieużywany — cała strona ma jasne tło) |

Podmiana logo = nadpisanie pliku `iwantex-logo.png` (te same nazwy) i podbicie `?v=` w `index.html`. Wszystkie sześć miejsc używa wersji ciemnej (`iwantex-logo.png`): nagłówek 46 px (40 px na telefonie), pieczątki na filmach 25 px (21 px), kafelek galerii 34 px, stopka 52 px (44 px). Wysokości są ustalone w `extras.css`.
`assets/brand/favicon.svg` to ikona karty przeglądarki (niezależna od logo).

## Konfiguracja (config.txt)

`config.txt` to plik konfiguracyjny strony — wartości w formacie `klucz=wartość`, komentarze po `#`.

| Klucz | Znaczenie |
|---|---|
| `facebook_url` | adres profilu Facebook; ustawia link ikony w prawym górnym pasku |

Po zmianie pliku wystarczy odświeżyć stronę. Jeśli klucz jest pusty, zostaje wartość zapisana w HTML.

## Media

Zdjęcia i filmy: Pexels — darmowe do użytku komercyjnego.
