<template>
  <span class="animal-fig" aria-hidden="true">
    <span class="animal-fig__emoji">{{ figure.emoji }}</span>
    <span class="animal-fig__trait">{{ figure.trait }}</span>
  </span>
</template>

<script setup>
defineProps({
  figure: {
    type: Object,
    required: true,
  },
})
</script>

<style scoped>
.animal-fig {
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: center;
  justify-content: center;
  width: 100%;
  line-height: 1.15;
  text-align: center;
}

.animal-fig__emoji {
  font-size: 32px;
  line-height: 1;
}

.animal-fig__trait {
  max-width: 100%;
  color: #26304a;
  font-size: 12px;
  font-weight: 800;
}

@media (max-width: 380px) {
  .animal-fig__emoji {
    font-size: 28px;
  }

  .animal-fig__trait {
    font-size: 11px;
  }
}
</style>
