#!/bin/bash
# Usage: ./set-domain.sh https://yournewdomain.com
OLD="https://astromath.isaac-apptest1.workers.dev"
NEW="${1%/}"
[ -z "$NEW" ] && { echo "Usage: ./set-domain.sh https://yournewdomain.com"; exit 1; }
sed -i "s#$OLD#$NEW#g" public/*.html public/robots.txt public/sitemap.xml
echo "Updated to $NEW"
