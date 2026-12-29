import { defineStore } from 'pinia'
import { seededRandom, pick } from './mockUtils'

const FIRST = ['Ava', 'Liam', 'Noah', 'Emma', 'Oliver', 'Sophia', 'Elijah', 'Mia', 'Lucas', 'Amara', 'Ethan', 'Yuki', 'Priya', 'Diego', 'Fatima', 'Sven', 'Nadia', 'Kwame', 'Ines', 'Omar']
const LAST = ['Bennett', 'Carter', 'Diaz', 'Eriksson', 'Fischer', 'Gomez', 'Haddad', 'Ibrahim', 'Jansen', 'Kumar', 'Lindqvist', 'Moreau', 'Nakamura', 'Osei', 'Petrov', 'Quintero', 'Reyes', 'Silva', 'Tanaka', 'Vance']
const ROLES = ['Admin', 'Editor', 'Viewer', 'Support']
const STATUSES = ['Active', 'Invited', 'Suspended']

function generate() {
  const rng = seededRandom(42)
  return FIRST.map((first, i) => {
    const last = LAST[i]
    return {
      id: i + 1,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}@company.com`,
      role: pick(rng, ROLES),
      status: pick(rng, STATUSES),
      lastActive: new Date(Date.now() - Math.floor(rng() * 30) * 86400000),
      initials: `${first[0]}${last[0]}`,
    }
  })
}

export const useUsersStore = defineStore('users', {
  state: () => ({
    items: generate(),
    loading: false,
  }),
  getters: {
    activeCount: (state) => state.items.filter((u) => u.status === 'Active').length,
  },
  actions: {
    remove(id) {
      this.items = this.items.filter((u) => u.id !== id)
    },
    addUser(user) {
      const id = Math.max(...this.items.map((u) => u.id), 0) + 1
      const initials = user.name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()
      this.items.unshift({ id, status: 'Invited', lastActive: new Date(), initials, ...user })
    },
  },
})
