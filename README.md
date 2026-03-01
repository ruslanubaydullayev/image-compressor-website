# Image Compressor

A simple, privacy-friendly image compressor built with **Nuxt 3**. Upload images, adjust quality, compress, and download—all in the browser (no server uploads).

Inspired by [iLoveIMG](https://www.iloveimg.com/compress-image).

## Features

- **Drag & drop** or click to select images
- **Batch compress** multiple JPG, PNG, WebP, and GIF files
- **Quality slider** to balance size vs. quality
- **Original vs compressed** size and % saved per image
- **Download** single files or all at once

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm run preview
```

## Tech

- [Nuxt 3](https://nuxt.com)
- [browser-image-compression](https://github.com/Donaldcwl/browser-image-compression) for client-side compression
