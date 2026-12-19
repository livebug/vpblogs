<template>
  <svg
    class="social-odd-fig"
    viewBox="0 0 160 92"
    preserveAspectRatio="xMidYMid meet"
    aria-hidden="true"
    focusable="false"
  >
    <template v-if="figure.kind === 'colorPanel'">
      <rect
        x="18"
        y="5"
        width="124"
        height="82"
        rx="16"
        :fill="figure.color === 'red' ? '#e64950' : '#3f7fda'"
        stroke="#fff4e3"
        stroke-width="3"
      />
      <rect
        x="29"
        y="16"
        width="102"
        height="60"
        rx="10"
        fill="none"
        stroke="#fff4e3"
        stroke-width="2"
        opacity="0.55"
      />
    </template>

    <template v-else-if="figure.kind === 'shape'">
      <rect x="16" y="4" width="128" height="84" rx="16" class="panel" />
      <circle v-if="figure.shape === 'circle'" cx="80" cy="46" r="30" class="shape-fill" />
      <polygon
        v-else-if="figure.shape === 'triangle-up'"
        points="80,14 116,78 44,78"
        class="shape-fill"
      />
      <polygon v-else points="80,78 116,14 44,14" class="shape-fill" />
    </template>

    <template v-else-if="figure.kind === 'abstract'">
      <rect x="16" y="4" width="128" height="84" rx="16" class="panel" />
      <template v-if="figure.variant === 'bei' || figure.variant === 'jie'">
        <circle cx="80" cy="24" r="10" class="shape-fill" />
        <text x="80" y="78" text-anchor="middle" class="abstract-glyph">
          {{ figure.variant === 'bei' ? '贝' : '介' }}
        </text>
      </template>
      <template v-else-if="figure.variant === 'drop-down' || figure.variant === 'drop-up'">
        <circle cx="80" cy="22" r="10" class="shape-fill" />
        <path
          v-if="figure.variant === 'drop-down'"
          d="M80 33c-14 17-22 27-22 37 0 11 9 18 22 18s22-7 22-18c0-10-8-20-22-37Z"
          class="shape-fill"
        />
        <path
          v-else
          d="M80 88c-14-17-22-27-22-37 0-11 9-18 22-18s22 7 22 18c0 10-8 20-22 37Z"
          class="shape-fill"
        />
      </template>
      <template
        v-else-if="figure.variant === 'pebble-down' || figure.variant === 'pebble-up'"
      >
        <circle cx="80" cy="22" r="10" class="shape-fill" />
        <path
          v-if="figure.variant === 'pebble-down'"
          d="M80 35c-20 0-31 12-31 27 0 14 14 22 31 22s31-8 31-22c0-15-11-27-31-27Z"
          class="shape-fill"
        />
        <path
          v-else
          d="M80 84c-20 0-31-12-31-27 0-14 14-22 31-22s31 8 31 22c0 15-11 27-31 27Z"
          class="shape-fill"
        />
      </template>
    </template>

    <template v-else-if="figure.kind === 'icon'">
      <rect x="16" y="4" width="128" height="84" rx="16" class="panel" />
      <g v-if="figure.icon === 'fire'" transform="translate(80 47) scale(1.18)">
        <path
          d="M0-29c8 10 18 16 18 29C18 11 10 20 0 20s-18-9-18-20c0-13 10-19 18-29Z"
          fill="#ef6a3c"
        />
        <path d="M0-10c4 6 8 9 8 15 0 6-4 10-8 10s-8-4-8-10c0-6 4-9 8-15Z" fill="#ffd166" />
      </g>
      <g v-else-if="figure.icon === 'water'" transform="translate(80 47) scale(1.18)">
        <path
          d="M0-29c-12 16-20 25-20 35C-20 16-11 24 0 24s20-8 20-18c0-10-8-19-20-35Z"
          fill="#4f9be8"
        />
        <path d="M-7 5c1 6 4 10 9 12" fill="none" stroke="#d9efff" stroke-width="3" stroke-linecap="round" />
      </g>
      <g v-else transform="translate(80 47) scale(1.18)">
        <g v-for="index in 6" :key="index" :transform="`rotate(${index * 60})`">
          <ellipse cx="0" cy="-19" rx="8" ry="15" fill="#f38bb1" />
        </g>
        <circle cx="0" cy="0" r="10" fill="#ffd166" />
        <circle cx="0" cy="0" r="4" fill="#f2a72f" />
        <path d="M0 10V31" fill="none" stroke="#64a861" stroke-width="4" stroke-linecap="round" />
      </g>
    </template>
  </svg>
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
.social-odd-fig {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.panel {
  fill: #fff9ee;
  stroke: #d7b88a;
  stroke-width: 2;
}

.shape-fill {
  fill: #263754;
}

.abstract-glyph {
  fill: #263754;
  font-family: 'Noto Serif SC', 'Songti SC', 'SimSun', serif;
  font-size: 46px;
  font-weight: 900;
}
</style>
