<script setup lang="ts">
defineProps<{
  product: {
    slug: string
    name: string
    summary: string
    price: number | null
    categoryName: string | null
    imageId: number | null
  }
}>()
</script>

<template>
  <NuxtLink class="card" :to="`/product/${product.slug}`">
    <AppImg class="card-img" :id="product.imageId" :alt="`${product.name}، ${product.summary}`" />
    <small v-if="product.categoryName">{{ product.categoryName }}</small>
    <h3>{{ product.name }}</h3>
    <p>{{ product.summary }}</p>
    <span class="card-price">{{ product.price ? formatPrice(product.price) : 'برای قیمت تماس بگیرید' }}</span>
  </NuxtLink>
</template>

<style>
.product-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:36px 2.7%;margin-top:28px}
.product-grid .card{
  display:block;
  transform-origin:center;
  transition:transform .3s cubic-bezier(.2,.8,.2,1), filter .3s;
  will-change:transform
}
.product-grid:not(.catalog-grid) .card{
  animation:product-card-enter .55s cubic-bezier(.2,.8,.2,1) both;
  animation-delay:calc(var(--card-delay,0) + 60ms)
}
.product-grid .card:hover,
.product-grid .card:focus-visible{
  transform:translateY(-6px)
}
.product-grid .card:focus-visible{outline:2px solid var(--red);outline-offset:6px;border-radius:var(--radius)}
.card-img{aspect-ratio:4/5;margin-bottom:14px}
.product-grid .card p{margin:6px 0}
.card-price{font-weight:600;color:var(--red)}
@keyframes product-card-enter{
  from{opacity:0;transform:translateY(18px) scale(.97)}
  to{opacity:1;transform:none}
}
@media (max-width:900px){.product-grid{grid-template-columns:repeat(2,1fr)}}
@media (max-width:700px){
  .product-grid{gap:22px 14px}
  .product-grid .card h3{font-size:var(--fs-md)}
  .product-grid .card p,.card-price{font-size:var(--fs-sm)}
  .card-img{border-radius:15px}
}
</style>