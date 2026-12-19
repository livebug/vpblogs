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
      <template v-else-if="figure.variant === 'two-lines' || figure.variant === 'three-lines'">
        <g v-if="figure.variant === 'two-lines'">
          <line x1="60" y1="18" x2="60" y2="74" stroke="#263754" stroke-width="6" stroke-linecap="round" />
          <line x1="100" y1="18" x2="100" y2="74" stroke="#263754" stroke-width="6" stroke-linecap="round" />
        </g>
        <g v-else>
          <line x1="48" y1="18" x2="48" y2="74" stroke="#263754" stroke-width="5" stroke-linecap="round" />
          <line x1="80" y1="18" x2="80" y2="74" stroke="#263754" stroke-width="5" stroke-linecap="round" />
          <line x1="112" y1="18" x2="112" y2="74" stroke="#263754" stroke-width="5" stroke-linecap="round" />
        </g>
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
      <g v-else-if="figure.icon === 'heels'" transform="translate(80 47) scale(1.18)">
        <path d="M-18 8c0-6 4-12 10-14l8-2c4-1 6 1 6 5v6c0 3-2 5-5 5h-14c-3 0-5-2-5-5Z" fill="#e84393" />
        <path d="M-8 8v14c0 2-1 3-3 3h-4c-2 0-3-1-3-3V8" fill="#e84393" />
        <rect x="-20" y="22" width="28" height="3" rx="1.5" fill="#c0392b" />
      </g>
      <g v-else-if="figure.icon === 'pipe'" transform="translate(80 47) scale(1.18)">
        <path d="M-12-8h8c4 0 6 2 6 6v4c0 4-2 6-6 6h-4v8c0 3-2 5-5 5h-6c-3 0-5-2-5-5v-20c0-3 2-4 4-4Z" fill="#8B4513" />
        <ellipse cx="-4" cy="-8" rx="6" ry="3" fill="#A0522D" />
        <path d="M2-2c4 0 8 2 10 6" fill="none" stroke="#666" stroke-width="2" stroke-linecap="round" />
      </g>
      <g v-else-if="figure.icon === 'sun'" transform="translate(80 47) scale(1.18)">
        <circle cx="0" cy="0" r="16" fill="#f39c12" />
        <g v-for="i in 8" :key="i" :transform="`rotate(${i * 45})`">
          <line x1="0" y1="-20" x2="0" y2="-28" stroke="#f39c12" stroke-width="3" stroke-linecap="round" />
        </g>
      </g>
      <g v-else-if="figure.icon === 'moon'" transform="translate(80 47) scale(1.18)">
        <path d="M8-18c-10 0-18 8-18 18s8 18 18 18c4 0 8-1 11-4-6 2-13-1-16-7s-1-13 5-17c-2-1-4-1-6-1Z" fill="#f1c40f" />
      </g>
      <g v-else-if="figure.icon === 'teapot'" transform="translate(80 47) scale(1.18)">
        <ellipse cx="0" cy="4" rx="18" ry="14" fill="#7f8c8d" />
        <path d="M18 0c6-2 10 2 8 8" fill="none" stroke="#7f8c8d" stroke-width="4" stroke-linecap="round" />
        <path d="M-18 2c-4 0-6 2-6 6s2 6 6 6" fill="none" stroke="#7f8c8d" stroke-width="3" stroke-linecap="round" />
        <ellipse cx="0" cy="-10" rx="8" ry="4" fill="#95a5a6" />
        <circle cx="0" cy="-14" r="3" fill="#7f8c8d" />
      </g>
      <g v-else-if="figure.icon === 'cup'" transform="translate(80 47) scale(1.18)">
        <path d="M-14-12h28v20c0 6-4 10-10 10h-8c-6 0-10-4-10-10Z" fill="#ecf0f1" stroke="#bdc3c7" stroke-width="2" />
        <path d="M14-4c4 0 6 2 6 6s-2 6-6 6" fill="none" stroke="#bdc3c7" stroke-width="3" stroke-linecap="round" />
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
