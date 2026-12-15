#!/bin/sh
# Optional rebuild. Requires FontTools and Brotli. Original OFL in site/public/licenses/.
set -eu
source_dir=node_modules/@fontsource-variable/noto-sans/files
for variant in latin-ext vietnamese; do
  pyftsubset "$source_dir/noto-sans-${variant}-wght-normal.woff2" \
    --unicodes='U+0181,U+018A,U+0198-0199,U+01B3-01B4,U+0253-0254,U+0257,U+0300-0304,U+0323,U+1E62-1E63,U+1EA0-1EF9,U+20A6' \
    --flavor=woff2 --output-file="site/public/fonts/billy-fallback-${variant}.woff2"
done
