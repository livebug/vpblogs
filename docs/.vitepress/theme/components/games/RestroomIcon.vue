<template>
  <svg
    class="restroom-icon"
    viewBox="0 0 64 64"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
  >
    <template v-if="name === 'female'">
      <circle cx="32" cy="9.5" r="6.2" />
      <path d="M25.5 19c0-2.1 2.7-3.8 6.5-3.8s6.5 1.7 6.5 3.8l1 11.5H24.5l1-11.5Z" />
      <path d="M24 30h16l7.5 23h-31L24 30Z" />
      <rect x="24.5" y="53" width="6" height="9.5" rx="3" />
      <rect x="33.5" y="53" width="6" height="9.5" rx="3" />
    </template>

    <template v-else-if="name === 'male'">
      <circle cx="32" cy="9.5" r="6.2" />
      <path d="M24.5 19.5c0-2.5 3.2-4.3 7.5-4.3s7.5 1.8 7.5 4.3l1.5 13H23l1.5-13Z" />
      <path d="M23.5 32h8v30h-6a2 2 0 0 1-2-2V32Z" />
      <path d="M32.5 32h8v28a2 2 0 0 1-2 2h-6V32Z" />
    </template>

    <template v-else-if="name === 'venus'">
      <g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round">
        <circle cx="32" cy="24" r="12.5" />
        <path d="M32 36.5V60M21 49h22" />
      </g>
    </template>

    <template v-else-if="name === 'mars'">
      <g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="26" cy="38" r="12.5" />
        <path d="M35 29 52 12M39 12h13v13" />
      </g>
    </template>
  </svg>
</template>

<script setup>
defineProps({
  name: {
    type: String,
    required: true,
    validator: (value) => ['female', 'male', 'venus', 'mars'].includes(value),
  },
})
</script>

<style scoped>
.restroom-icon {
  display: block;
  width: 1em;
  height: 1em;
  flex: none;
}
</style>
