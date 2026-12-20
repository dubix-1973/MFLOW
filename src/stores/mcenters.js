import { defineStore } from 'pinia'
import { seededRandom, pick } from './mockUtils'
import { requestApi } from './api'

const CITIES = ['Austin', 'Toronto', 'Manchester', 'Berlin', 'Lyon', 'Madrid', 'Milan', 'Rotterdam', 'Malmö', 'Oslo', 'Osaka', 'Busan', 'Melbourne', 'Recife', 'Guadalajara', 'Pune', 'Singapore', 'Dubai', 'Cape Town', 'Haifa']
const STATUSES = ['Operational', 'Under Maintenance', 'Offline']
const TIERS = ['Tier 1', 'Tier 2', 'Tier 3']

function createDefaultForm() {
  return {
    id:-1,
    McenterName: '',
    McenterAddress: '',
    McenterContactPerson: '',
    McenterCountry: '',
    McenterMail: '',
    McenterPhone: '',
    isActive: false,
    HasPWSIntegration: false,
  }
}

function mapItemToForm(item) 
{
  if (!item) return createDefaultForm()

  return {
    McenterName: item.McenterName || item.name || '',
    McenterAddress: item.McenterAddress || item.Address || '',
    McenterContactPerson: item.McenterContactPerson || item.ContactPerson || '',
    McenterCountry: item.McenterCountry || item.Country || '',
    McenterMail: item.McenterMail || item.Email || item.Mail || '',
    McenterPhone: item.McenterPhone || item.Phone || '',
    isActive: item.isActive === true || item.isActive === 1 || item.isActive === '1' || item.isActive === 'true',
    HasPWSIntegration: item.HasPWSIntegration === true || item.HasPWSIntegration === 1 || item.HasPWSIntegration === '1' || item.HasPWSIntegration === 'true',
  }
}

function generate() {
  const rng = seededRandom(21)
  return CITIES.map((city, i) => ({
    id: i + 1,
    name: `${city} Center`,
    city,
    tier: pick(rng, TIERS),
    status: pick(rng, STATUSES),
    capacity: Math.floor(rng() * 400) + 50,
    utilization: Math.floor(rng() * 100),
    manager: ['J. Rivera', 'S. Chen', 'M. Novak', 'A. Okafor', 'L. Bianchi'][Math.floor(rng() * 5)],
  }))
}

export const useMcentersStore = defineStore('mcenters', {
  state: () => ({
    items: generate(),
    loading: false,
    selectedItem: null,
    isModalOpen: false,
    modalMode: 'add',
    form: createDefaultForm(),
  }),

  getters: {
    operationalCount: (state) => state.items.filter((m) => m.status === 'Operational').length,
  },

  actions: 
  {
    async loadItems() 
    {
      this.loading = true
      try {
        const { data, ok } = await requestApi('mflow/xMflowMcenters', null, 'GET')
        if (!ok) {
          throw new Error('Failed to load centers')
        }
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.items)
              ? data.items
              : []
        this.items = list.length > 0 ? list : generate()
      } catch (error) {
        console.error('Failed to load centers', error)
        this.items = generate()
      } finally {
        this.loading = false
      }
    },

    async loadItemById(id) {
      this.loading = true

      try {
        const { data, ok } = await requestApi(`mflow/xMflowMcenters/${id}`, null, 'GET')

        if (!ok) {
          throw new Error('Failed to load center item')
        }

        this.selectedItem = data?.data || data?.item || data || null
        this.form = mapItemToForm(this.selectedItem)
        return this.selectedItem
      } catch (error) {
        console.error('Failed to load center item', error)
        this.selectedItem = null
        return null
      } finally {
        this.loading = false
      }
    },

    openAddModal() {
      this.modalMode = 'add'
      this.selectedItem = null
      this.form = createDefaultForm()
      this.isModalOpen = true
    },

    openEditModal(id) {
      this.modalMode = 'edit'
      this.isModalOpen = true
      return this.loadItemById(id)
    },

    async updateMcenter(mcenterData)
    {
      const payload = JSON.parse(JSON.stringify(mcenterData));
      const { data, ok } = await requestApi('mflow/xMflowMcenters/', payload, 'POST')
      if (!ok) {throw new Error('Failed to update mcenter data')}
    },      


    closeModal() {
      this.isModalOpen = false
      this.selectedItem = null
      this.modalMode = 'add'
    },
    remove(id) {
      //this.items = this.items.filter((m) => m.id !== id)
    },
  },
})
