#!/usr/bin/env bash
# Test the nginx routes of the image (SITE.md, "The server", rows 1-7).
# Builds the image, runs it on port 19480 with GO_HOST=go.example.test,
# checks each route, and removes the container at the end.
set -uo pipefail

PORT=19480
GO=go.example.test
NAME=tandu-site-routes
IMAGE=tandu-site:gate
cd "$(dirname "$0")/.."

if ! docker info >/dev/null 2>&1; then
  echo "FAIL: Docker is not running. Start Docker Desktop, then run the gate again."
  exit 1
fi

docker rm -f "$NAME" >/dev/null 2>&1
trap 'docker rm -f "$NAME" >/dev/null 2>&1' EXIT

echo "routes: building the image"
log=$(mktemp)
docker build -q -t "$IMAGE" . >"$log" 2>&1 || { cat "$log"; echo "FAIL: docker build"; exit 1; }
rm -f "$log"
docker run -d --name "$NAME" -p "$PORT:8080" -e GO_HOST="$GO" "$IMAGE" >/dev/null \
  || { echo "FAIL: docker run"; exit 1; }

for _ in $(seq 1 50); do
  curl -s -o /dev/null "http://localhost:$PORT/" && break
  perl -e 'select(undef,undef,undef,0.2)'
done

fails=0
# check <host> <path> <code> [location] [header]
check() {
  local host=$1 path=$2 want=$3 loc=${4:-} hdr=${5:-}
  local out code got
  out=$(curl -s -o /dev/null -D - -H "Host: $host" "http://localhost:$PORT$path")
  code=$(printf '%s' "$out" | head -1 | awk '{print $2}')
  got=$(printf '%s' "$out" | tr -d '\r' | awk -F': ' 'tolower($1)=="location"{print $2}')
  if [ "$code" != "$want" ]; then
    echo "FAIL $host$path: code $code, want $want"; fails=$((fails+1)); return
  fi
  if [ -n "$loc" ] && [ "$got" != "$loc" ]; then
    echo "FAIL $host$path: location '$got', want '$loc'"; fails=$((fails+1)); return
  fi
  if [ -n "$hdr" ] && ! printf '%s' "$out" | tr -d '\r' | grep -qi "^$hdr"; then
    echo "FAIL $host$path: no header '$hdr'"; fails=$((fails+1)); return
  fi
  if [ -z "$hdr" ] && printf '%s' "$out" | grep -qi '^x-robots-tag'; then
    echo "FAIL $host$path: X-Robots-Tag on a prod host"; fails=$((fails+1)); return
  fi
  echo "ok   $host$path -> $code${got:+ $got}"
}

H=www.tandu.me
# 1. A path with a file serves the file.
for p in / /FAQ /the-team /the-manifest /en /en/FAQ /en/the-team /robots.txt /sitemap.xml; do
  check $H "$p" 200
done
check $H /FAQ/ 200
# 2. The lower-case FAQ path.
check $H /faq 200
check $H /en/faq 200
# 3. tandu.me answers 301 to the same path on www.tandu.me.
check tandu.me / 301 https://www.tandu.me/
check tandu.me /the-team 301 https://www.tandu.me/the-team
check tandu.me /sitemap.xml 301 https://www.tandu.me/sitemap.xml
check tandu.me "/kan11?utm_source=tv" 301 "https://www.tandu.me/kan11?utm_source=tv"
# 4. A campaign name or code goes to the go host, with its query.
check $H /kan11 302 "https://$GO/kan11"
check $H /kan11/ 302 "https://$GO/kan11"
check $H "/kan11?utm_source=tv" 302 "https://$GO/kan11?utm_source=tv"
check $H /en/kan11 302 "https://$GO/kan11/en"
check $H /%D7%98%D7%A0%D7%93%D7%95 302 "https://$GO/%D7%98%D7%A0%D7%93%D7%95"
# 5. Any other path goes to the homepage of its language.
check $H /no/such/page 302 /
check $H /missing.png 302 /
check $H /en/no/such/page 302 /en
check $H /_astro/missing.js 404
# 6. Staging has noindex on every answer; prod has none (checked above).
check tandu-site-staging-858568617029.europe-west1.run.app / 200 "" "x-robots-tag: noindex"
check tandu-site-staging-858568617029.europe-west1.run.app /kan11 302 "https://$GO/kan11" "x-robots-tag: noindex"
check tandu-site-staging-858568617029.europe-west1.run.app /no/such/page 302 / "x-robots-tag: noindex"

# 7. The old privacy URLs go to the legal pages.
check $H /app-privacy.he.html 301 https://legal.tandu.me/privacy
check $H /app-privacy.en.html 301 "https://legal.tandu.me/privacy?lang=en"

# 8. The old how-it-works pages go to the section on the home page.
check $H /how-it-works 301 "/#how-it-works"
check $H /how-it-works/ 301 "/#how-it-works"
check $H "/how-it-works?c=ABC234" 301 "/?c=ABC234#how-it-works"
check $H /en/how-it-works 301 "/en#how-it-works"
check $H /en/how-it-works/ 301 "/en#how-it-works"

# Cache and gzip.
asset=$(curl -s -H "Host: $H" "http://localhost:$PORT/" | grep -o '/_astro/[^"]*\.css' | head -1)
curl -s -o /dev/null -D - -H "Host: $H" "http://localhost:$PORT$asset" | grep -qi 'cache-control: public, max-age=31536000, immutable' \
  && echo "ok   $asset has the 1-year cache" || { echo "FAIL $asset: no 1-year cache"; fails=$((fails+1)); }
curl -s -o /dev/null -D - -H "Host: $H" "http://localhost:$PORT/the-team" | grep -qi 'cache-control: no-cache' \
  && echo "ok   pages are no-cache" || { echo "FAIL pages: no no-cache"; fails=$((fails+1)); }
curl -s -o /dev/null -D - -H "Host: $H" -H 'Accept-Encoding: gzip' "http://localhost:$PORT/" | grep -qi 'content-encoding: gzip' \
  && echo "ok   pages are gzipped" || { echo "FAIL pages: no gzip"; fails=$((fails+1)); }

if [ "$fails" -gt 0 ]; then echo "routes: $fails failed"; exit 1; fi
echo "routes: all passed"
