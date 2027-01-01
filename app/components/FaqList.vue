<script setup lang="ts">
defineProps<{ items: { question: string; answer: string }[] }>()

const animations = new WeakMap<HTMLDetailsElement, Animation>()

// Native summary activation dispatches click for both Enter and Space.
function toggle(event: MouseEvent) {
  const summary = event.currentTarget as HTMLElement
  const details = summary.parentElement as HTMLDetailsElement
  const answer = summary.nextElementSibling as HTMLElement
  if (!answer.animate) return

  event.preventDefault()
  const running = animations.get(details)
  const opening = !details.open
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    running?.cancel()
    animations.delete(details)
    details.open = opening
    return
  }

  if (running) {
    running.cancel()
    animations.delete(details)
  }

  const height = opening
    ? answer.scrollHeight
    : answer.getBoundingClientRect().height
  if (opening) details.open = true
  const animation = answer.animate([
    opening
      ? { height: '0px', opacity: 0, transform: 'translateY(-6px)' }
      : { height: `${height}px`, opacity: 1, transform: 'translateY(0)' },
    opening
      ? { height: `${height}px`, opacity: 1, transform: 'translateY(0)' }
      : { height: '0px', opacity: 0, transform: 'translateY(-6px)' },
  ], {
    duration: 220,
    easing: 'cubic-bezier(.45,0,.25,1)',
    fill: 'both',
  })
  animations.set(details, animation)
  animation.onfinish = () => {
    if (animations.get(details) !== animation) return
    details.open = opening
    answer.style.removeProperty('height')
    answer.style.removeProperty('opacity')
    answer.style.removeProperty('transform')
    animations.delete(details)
    animation.cancel()
  }
}
</script>

<template>
  <div class="faq-list">
    <details v-for="f in items" :key="f.question">
      <summary @click="toggle">{{ f.question }}<span aria-hidden="true">+</span></summary>
      <div class="faq-answer"><p>{{ f.answer }}</p></div>
    </details>
  </div>
</template>

<style>
.faq-list details {
  border: 1px solid transparent;
  border-bottom-color: var(--line);
  transition: background-color .3s, border-color .3s, border-radius .3s;
}
.faq-list details[open]:not([data-closing]) {
  border-color: #96354855;
  border-radius: 16px;
  background: #96354808;
}
.faq-list summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 48px;
  padding: 12px 14px;
  font-weight: 600;
  cursor: pointer;
  list-style: none;
}
.faq-list summary::-webkit-details-marker { display: none }
.faq-list summary:hover, .faq-list summary:focus-visible { color: var(--red) }
.faq-list summary span {
  flex: none;
  color: var(--red);
  font-size: var(--fs-xl);
  line-height: 1;
  transition: transform .4s cubic-bezier(.2,.8,.2,1);
}
.faq-list details[open]:not([data-closing]) summary span { transform: rotate(45deg) }
.faq-answer { overflow: hidden }
.faq-answer p { margin: 0 14px 16px }
</style>