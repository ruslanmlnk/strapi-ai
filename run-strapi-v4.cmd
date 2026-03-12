@echo off
setlocal

npx -y -p node@20 node .\node_modules\@strapi\strapi\bin\strapi.js %*
