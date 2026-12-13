#!/usr/bin/env bash
# Smoke-test a deployed site: the pages answer and the routes work.
# Read-only, so it is safe on any environment.
#
# Usage: smoke.sh <base_url>
set -euo pipefail

BASE="${1:?usage: smoke.sh <base_url>}"
fail() { echo "FAIL: $*"; exit 1; }

for p in / /how-it-works /FAQ /faq /the-team /the-manifest /en /en/how-it-works /en/FAQ /en/the-team /robots.txt /sitemap.xml; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE$p")
  [ "$code" = 200 ] || fail "$BASE$p answered $code"
done
# Read the page first: `curl | grep -q` fails under pipefail when grep stops
# early and curl gets SIGPIPE.
home=$(curl -s "$BASE/")
[[ "$home" == *google-site-verification* ]] || fail "home has no google-site-verification tag"
loc=$(curl -s -o /dev/null -w '%{redirect_url}' "$BASE/no/such/page")
case "$loc" in */) ;; *) fail "/no/such/page did not go to the homepage ($loc)";; esac

echo "site smoke passed: $BASE"
