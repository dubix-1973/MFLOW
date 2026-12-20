<script setup>
import { computed } from 'vue'
import { useOrdersStore } from '../stores/orders'
import { formatCurrency } from '../stores/mockUtils'
import StatCard from '../components/StatCard.vue'
import { FileBarChart, TrendingUp } from 'lucide-vue-next'

const orders = useOrdersStore()

const byCountry = computed(() => {
  const map = {}
  orders.items.forEach((o) => {
    map[o.country] = (map[o.country] || 0) + o.total
  })
  return Object.entries(map)
    .map(([country, total]) => ({ country, total }))
    .sort((a, b) => b.total - a.total)
})

const maxCountryTotal = computed(() => Math.max(...byCountry.value.map((c) => c.total), 1))

const last6Weeks = computed(() => {
  const now = Date.now()
  const buckets = Array.from({ length: 6 }, (_, i) => ({ label: `W${6 - i}`, total: 0 }))
  orders.items.forEach((o) => {
    const weeksAgo = Math.floor((now - o.date.getTime()) / (7 * 86400000))
    if (weeksAgo >= 0 && weeksAgo < 6) {
      buckets[5 - weeksAgo].total += o.total
    }
  })
  return buckets
})

const maxWeekTotal = computed(() => Math.max(...last6Weeks.value.map((w) => w.total), 1))
</script>

<template>
  <div class="stack">
    <div class="stat-grid">
      <StatCard label="Total revenue" :value="formatCurrency(orders.revenue)" :icon="FileBarChart" />
      <StatCard label="Avg. order value" :value="formatCurrency(orders.revenue / orders.items.length)" :icon="TrendingUp" />
    </div>

    <div class="panel">
      <h3>Revenue by week</h3>
      <div class="bar-chart">
        <div v-for="w in last6Weeks" :key="w.label" class="bar-col">
          <div class="bar" :style="{ height: (w.total / maxWeekTotal) * 140 + 'px' }" />
          <span class="bar-label mono">{{ w.label }}</span>
        </div>
      </div>
    </div>

    <div class="panel">
      <h3>Revenue by country</h3>
      <div class="country-list">
        <div v-for="c in byCountry" :key="c.country" class="country-row">
          <span class="mono country-code">{{ c.country }}</span>
          <div class="country-bar">
            <div class="country-fill" :style="{ width: (c.total / maxCountryTotal) * 100 + '%' }" />
          </div>
          <span class="mono country-total">{{ formatCurrency(c.total) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  max-width: 600px;
}

.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 22px 24px;
}

.panel h3 {
  font-size: 14.5px;
  font-weight: 600;
  margin-bottom: 18px;
}

.bar-chart {
  display: flex;
  align-items: flex-end;
  gap: 18px;
  height: 160px;
}

.bar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.bar {
  width: 100%;
  max-width: 40px;
  background: linear-gradient(180deg, var(--accent-strong), var(--accent));
  border-radius: 4px 4px 0 0;
  min-height: 4px;
}

.bar-label {
  font-size: 11px;
  color: var(--text-tertiary);
}

.country-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.country-row {
  display: grid;
  grid-template-columns: 40px 1fr 90px;
  align-items: center;
  gap: 14px;
}

.country-code {
  font-size: 12px;
  color: var(--text-secondary);
}

.country-bar {
  height: 8px;
  border-radius: 4px;
  background: var(--surface-3);
  overflow: hidden;
}

.country-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 4px;
}

.country-total {
  font-size: 12.5px;
  text-align: right;
  color: var(--text-secondary);
}
</style>
