import { defineStore } from 'pinia'
import { seededRandom, pick } from './mockUtils'
import { requestApi } from './api'

export const useCountriesStore = defineStore('countries', {
  state: () => ({
    items: [],        // countries
    mcenters: [],
    distributers: [],
    selectedItem: null,
    loading: false,
    filterProps:
    {
      showActive:-1,
      McenterAttached:1
    }
  }),
  getters: {
    activeCount: (state) => state.items.filter((c) => c.isActive).length,
    filteredItems: (state) => {
      return state.items.filter((item) => {
        // showActive: -1 = show all, 1 = active only, 0 = inactive only

        const showActive = Number(state.filterProps.showActive)
        const mcenterAttached = Number(state.filterProps.McenterAttached)

        if (showActive !== -1) {
            const isActive = item.isActive ? 1 : 0
            if (isActive !== showActive) return false
        }

        if (mcenterAttached !== -1) {
            const hasMcenter = item.mcenter_id != null ? 1 : 0
            if (hasMcenter !== mcenterAttached) return false
        }

        return true

      })
    }
  },
  actions: {
    async loadItemById(id) {
      this.loading = true
        try
        {
          const { data, ok } = await requestApi('mflow/xCountries/'+id, null, 'GET')
          if (!ok) {throw new Error('Failed to load xCountries')}        
          return data;
        } 
        catch (error){
          console.error('Failed to load xCountries', error)
          return null
        } 
    },    
    async updateCountry(itemData)
    {
      const payload = JSON.parse(JSON.stringify(itemData));
      const { data, ok } = await requestApi('mflow/xCountries/', payload, 'POST')
      if (!ok) {throw new Error('Failed to updateCountry')}
    },         
    setFilterProp(key, value) {
        if (Object.prototype.hasOwnProperty.call(this.filterProps, key)) {
            this.filterProps[key] = value
        } else {
            console.warn(`Unknown filter prop: ${key}`)
        }
    },
    resetFilterProps() {
        this.filterProps = {
            showActive: -1,
            McenterAttached: -1
        }
    },    
    getMcenterName(id) {
      let name = "";
      if (this.mcenters?.length > 0) {
        const match = this.mcenters.find((m) => m.id === id);
        if (match) {
          name = match.McenterName;
        }
      }
      return name;
    },
    getDistributerName(id) {
      let name = "";
      if (this.distributers?.length > 0) {
        const match = this.distributers.find((d) => d.userID === id);
        if (match) {
          name = `${match.FirstName} ${match.LastName}`.trim();
        }
      }
      return name;
    },
    async loadItems() 
    {
      this.loading = true
      try {
        const { data, ok } = await requestApi('mflow/xCountries', null, 'GET')
        if (!ok) {
          throw new Error('Failed to load countries')
        }

        this.items = Array.isArray(data?.countries) ? data.countries : []
        this.mcenters = Array.isArray(data?.mcenters) ? data.mcenters : []
        this.distributers = Array.isArray(data?.distributers) ? data.distributers : []

      } catch (error) {
        console.error('Failed to load countries', error)
        this.items = []
        this.mcenters = []
        this.distributers = []
      } finally {
        this.loading = false
      }
    }
  }
})