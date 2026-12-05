#!/usr/bin/env sh
# Regenerates src/assets/world.topo.json (used by the landing map).
# Source: Natural Earth 1:50m "admin 0 map units" (public domain): it splits the UK
# into England/Scotland/Wales/N. Ireland and metropolitan France from its overseas regions.
# Antarctica is clipped out (lat < -58) to save space.
# Usage: sh scripts/build-world-map.sh
set -e
TMP="$(mktemp -d)"
curl -sSL -o "$TMP/map_units.geojson" \
  https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_map_units.geojson
npx -y mapshaper@0.6 "$TMP/map_units.geojson" \
  -clip bbox=-180,-58,180,84 \
  -filter-fields GU_A3,NAME,CONTINENT \
  -rename-fields id=GU_A3,name=NAME,continent=CONTINENT \
  -rename-layers countries \
  -simplify 10% keep-shapes \
  -o format=topojson quantization=10000 src/assets/world.topo.json
rm -rf "$TMP"
