#!/bin/bash
# Usage: ./set-domain.sh https://yournewdomain.com
# Swaps the site address in every HTML page, robots.txt and sitemap.xml.
OLD="https://astromath.isaac-apptest1.workers.dev"
NEW="${1%/}"
[ -z "$NEW" ] && { echo "Usage: ./set-domain.sh https://yournewdomain.com"; exit 1; }
sed -i "s#$OLD#$NEW#g" *.html robots.txt sitemap.xml
echo "Updated to $NEW"
