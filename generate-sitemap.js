#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://abiddasurkar.github.io/weather-dashboard';
const OUTPUT_PATH = path.join(__dirname, 'public', 'sitemap.xml');

// Routes for weather dashboard
const routes = [
  { path: '/', priority: 1.0, changefreq: 'daily' },
  { path: '/favorites', priority: 0.8, changefreq: 'daily' },
  { path: '/settings', priority: 0.5, changefreq: 'monthly' },
];

function generateSitemap(routes) {
  const urlEntries = routes.map(r => `
  <url>
    <loc>${BASE_URL}${r.path}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;
}

try {
  const sitemap = generateSitemap(routes);
  fs.writeFileSync(OUTPUT_PATH, sitemap);
  console.log('✅ Sitemap generated successfully!');
} catch (error) {
  console.error('❌ Error generating sitemap:', error.message);
}