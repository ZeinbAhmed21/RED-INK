#!/bin/sh
# Build the playable: one page, one script, one stylesheet, nothing fetched at run time.
#   tools/build.sh [out-dir]        default: dist
# The same command produces the build that gets photographed and the build that ships, so a
# frame and a release can never come from different code.
set -e
out="${1:-dist}"
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"
mkdir -p "$out"

cat > "$out/index.html" <<'HTML'
<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
<meta name="theme-color" content="#120d0b">
<title>RED INK</title>
<link rel="stylesheet" href="main.css">
</head>
<body>
<div id="root"></div>
<script src="main.js"></script>
</body>
</html>
HTML

cp src/style.css "$out/main.css"
esbuild src/main.tsx --bundle --jsx=transform --outfile="$out/main.js" --log-level=error
printf '%s\n' "built $out: $(wc -c < "$out/main.js") bytes of script, $(wc -c < "$out/main.css") bytes of style"
