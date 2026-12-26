<script setup lang="ts">
defineProps<{ items: { question: string; answer: string }[] }>()
</script>

<template>
  <div class="faq-list">
    <details v-for="f in items" :key="f.question">
      <summary>{{ f.question }}</summary>
      <p>{{ f.answer }}</p>
    </details>
  </div>
</template>

<style>
.faq-list details{border-bottom:1px solid var(--line)}
.faq-list summary{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:48px;padding:12px 0;font-weight:600;cursor:pointer;list-style:none}
.faq-list summary::-webkit-details-marker{display:none}
.faq-list summary::after{content:"+";color:var(--red);font-size:24px;line-height:1}
.faq-list details[open] summary::after{content:"−"}
.faq-list summary:hover{color:var(--red)}
.faq-list p{margin:0 0 18px}
</style>