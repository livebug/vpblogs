<template>
  <span class="formula-fig" aria-hidden="true">{{ figure.formula }}</span>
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
.formula-fig {
  display: block;
  max-width: 100%;
  overflow: hidden;
  color: #26304a;
  font-family: Georgia, 'Times New Roman', 'Noto Serif', serif;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.15;
  text-align: center;
  white-space: nowrap;
}

@media (max-width: 380px) {
  .formula-fig {
    font-size: 15px;
  }
}
</style>
