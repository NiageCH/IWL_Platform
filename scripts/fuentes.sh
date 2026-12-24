#!/usr/bin/env bash
#
# Regenera las fuentes de app/fuentes/ desde el repositorio de Google Fonts.
#
# No corre en la compilación: las fuentes van en el repositorio para que
# compilar no dependa de Google. Esto solo hace falta para cambiar de versión.
#
#   python3 -m venv /tmp/venv-fuentes && /tmp/venv-fuentes/bin/pip install fonttools brotli
#   PYFTSUBSET=/tmp/venv-fuentes/bin/pyftsubset PYTHON=/tmp/venv-fuentes/bin/python scripts/fuentes.sh
#
# Comprobado el 23 dic 2026: con estas opciones se ven píxel a píxel igual
# que las que servía next/font/google, en /entrar y en /cartera.
#
# Dos cosas que no son evidentes:
#
# · Las opciones de pyftsubset que lo conservan todo (nombres de glifo, tabla
#   name, el contorno de .notdef, todas las tablas) no son de adorno. Con las
#   de por defecto, el texto se pinta distinto en el borde de cada letra
#   —3.152 píxeles en /entrar—, aunque los contornos, las métricas y el eje
#   de peso sean idénticos. Pasaba incluso con el propio fichero de Google.
#
# · Zalando Sans Expanded no se recorta: tiene «Zalando» como nombre
#   reservado, y la OFL cuenta recortarla como modificarla, lo que obligaría
#   a renombrarla. Va entera, solo pasada a woff2, que no toca ningún glifo.

set -euo pipefail

PYFTSUBSET="${PYFTSUBSET:-pyftsubset}"
PYTHON="${PYTHON:-python3}"
DESTINO="$(cd "$(dirname "$0")/.." && pwd)/app/fuentes"
ORIGEN="https://raw.githubusercontent.com/google/fonts/main/ofl"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Los mismos rangos que servía Google, por familia
LATIN="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
LATEXT="U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF"
VIET="U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+1EA0-1EF9,U+20AB"
CIRILICO="U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F,U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116"
GRIEGO="U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF"

baja() { # carpeta, fichero de Google, nombre local
  curl -sfL -o "$TMP/$3.ttf" "$ORIGEN/$1/$(printf '%s' "$2" | sed 's/\[/%5B/; s/\]/%5D/')"
  curl -sfL -o "$DESTINO/OFL-$3.txt" "$ORIGEN/$1/OFL.txt"
}

corta() { # nombre, rangos
  "$PYFTSUBSET" "$TMP/$1.ttf" --unicodes="$2" \
    '--layout-features=*' --glyph-names '--name-IDs=*' '--name-languages=*' \
    --notdef-outline --no-prune-unicode-ranges --no-hinting '--drop-tables=' \
    --flavor=woff2 --output-file="$DESTINO/$1.woff2"
}

mkdir -p "$DESTINO"
baja zalandosansexpanded 'ZalandoSansExpanded[wght].ttf' ZalandoSansExpanded
baja montserrat 'Montserrat[wght].ttf' Montserrat
baja robotomono 'RobotoMono[wght].ttf' RobotoMono

"$PYTHON" -c "
from fontTools.ttLib import TTFont
f = TTFont('$TMP/ZalandoSansExpanded.ttf', recalcTimestamp=False); f.flavor = 'woff2'; f.save('$DESTINO/ZalandoSansExpanded.woff2')"
corta Montserrat "$LATIN,$LATEXT,$VIET,$CIRILICO"
corta RobotoMono "$LATIN,$LATEXT,$VIET,$CIRILICO,$GRIEGO"

ls -la "$DESTINO"
