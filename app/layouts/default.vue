<script setup lang="ts">
import '~/assets/css/base.css'
import '~/assets/css/chrome.css'
</script>

<template>
  <div id="top">
    <a class="skip" href="#main">رفتن به محتوا</a>
    <div class="progress" aria-hidden="true" />
    <SiteHeader />
    <main id="main">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>