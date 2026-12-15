# Panduranga Jewellery Works

A responsive, cinematic jewellery landing page inspired by the supplied Chiaro reference. The visual design, copy, particle sculpture and motion are implemented locally. The site is plain HTML, CSS and JavaScript.

## Preview

Open `index.html` in a browser, or run a local static web server from this folder:

```sh
node -e "require('http').createServer((q,r)=>{const f=require('fs'),p=require('path');let n=p.join(process.cwd(),q.url==='/'?'index.html':q.url.split('?')[0]);f.readFile(n,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.jpg':'image/jpeg','.woff2':'font/woff2'})[p.extname(n)]||'application/octet-stream');r.end(b)})}).listen(3000)"
```

Or deploy the repository on Vercel as a static site with no build command and the repository root as the output directory.

## Features

- Animated gold particle filigree and a pointer-responsive jewellery study
- Individual gold and silver product cards, filters and product enquiries
- A scroll-drawn gold thread in the craft section
- Scroll reveals and changing jewellery studies
- Responsive navigation and mobile layout
- Gold and silver collection dialogs
- Workshop service accordions
- WhatsApp, telephone and map links
- Reduced-motion support and keyboard focus styles

## Content and assets

Business details and individual catalogue images were taken from the existing public Panduranga site. Confirm the owner has permission to reuse the catalogue photographs before launch. The editorial jewellery and workshop images are **AI-generated concept imagery**, not verified photographs of the shop or its stock. Replace them with approved photographs before going live. Confirm contact details and the spelling of the business name with the owner before launch.

Cormorant Garamond and DM Sans are distributed under the SIL Open Font License. See the license files in `assets`.
