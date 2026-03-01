<template>
  <div class="layout">
    <header class="header">
      <NuxtLink to="/" class="logo">
        <span class="logo-icon">◇</span>
        <span class="logo-text">Compress Image</span>
      </NuxtLink>
      <p class="tagline">Reduce image size at best quality. JPG, PNG, WebP & GIF.</p>
    </header>
    <main class="main">
      <slot />
    </main>
    <footer class="footer">
      <span>© {{ new Date().getFullYear() }} Image Compressor</span>
    </footer>
  </div>
</template>
