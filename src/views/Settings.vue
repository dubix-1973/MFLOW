<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import FormField from '../components/FormField.vue'
import BaseButton from '../components/BaseButton.vue'

const auth = useAuthStore()
const name = ref(auth.user.name)
const email = ref(auth.user.email)
const saved = ref(false)

function save() {
  auth.user.name = name.value
  auth.user.email = email.value
  saved.value = true
  setTimeout(() => (saved.value = false), 2000)
}
</script>

<template>
  <div class="stack">
    <div class="panel">
      <h3>Profile</h3>
      <p class="hint">Update the name and email shown across the console.</p>
      <FormField v-model="name" label="Full name" />
      <FormField v-model="email" label="Email" type="email" />
      <div class="save-row">
        <BaseButton variant="primary" @click="save">Save changes</BaseButton>
        <span v-if="saved" class="saved-msg">Saved</span>
      </div>
    </div>

    <div class="panel">
      <h3>Preferences</h3>
      <p class="hint">These are placeholders — wire up to your real settings API later.</p>
      <label class="pref-row">
        <span>Email me weekly summary reports</span>
        <input type="checkbox" checked />
      </label>
      <label class="pref-row">
        <span>Notify on new order</span>
        <input type="checkbox" checked />
      </label>
      <label class="pref-row">
        <span>Notify on center status change</span>
        <input type="checkbox" />
      </label>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 520px;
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
  margin-bottom: 6px;
}

.hint {
  font-size: 12.5px;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

.save-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 4px;
}

.saved-msg {
  font-size: 12.5px;
  color: var(--success);
}

.pref-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
  font-size: 13px;
}

.pref-row:last-child {
  border-bottom: none;
}

.pref-row input[type='checkbox'] {
  accent-color: var(--accent);
  width: 16px;
  height: 16px;
}
</style>
