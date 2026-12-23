import { defineStore } from 'pinia'
import { useAuthStore } from './auth'
import { requestApi } from './api'

export const useOptionsStore = defineStore('options', {
  state: () => ({
    userInitData:null,
    storeCountries: null,
    storeDistributers: null,
    storeMcenters: null,
    storeStates: null,

    _loadingPromise: null, // tracks an in-flight request so simultaneous callers share it
  }),

  getters: {
    isLoaded: (state) => state.storeCountries !== null,

    // Returns a function, so call it as store.getCountryName(id)
    getCountryName: (state) => (id, fallback = '') =>
      state.storeCountries?.find(c => c.CountryID == id)?.Nicename ?? fallback,

    getStateName: (state) => (id, fallback = '') =>
      state.storeStates?.find(s => s.StateID == id)?.Name ?? fallback,

  },

  actions: {
    // call this from any component; it fetches once and every subsequent
    // call (from any component) resolves instantly from cache



    async loadOptions() {
      if (this.isLoaded) return this._asObject()
      if (this._loadingPromise) return this._loadingPromise
      this._loadingPromise = this._fetchOptions()
      const result = await this._loadingPromise
      this._loadingPromise = null
      return result
    },

    async _fetchOptions() {
      try {
        const { data, ok } = await requestApi('mflow/xMflowUsersOptions', null, 'GET')
        if (!ok) throw new Error('Failed to load options')

        this.storeCountries = data.countries ?? []
        this.storeDistributers = data.distributers ?? []
        this.storeMcenters = data.mcenters ?? []
        this.storeStates = data.states ?? []
      } catch (error) {
        console.error('Failed to load options', error)
        this.storeCountries = []
        this.storeDistributers = []
        this.storeMcenters = []
        this.storeStates = []
      }
      return this._asObject()
    },

    _asObject() {
      return {
        storeCountries: this.storeCountries,
        storeDistributers: this.storeDistributers,
        storeMcenters: this.storeMcenters,
        storeStates: this.storeStates,
      }
    },
  },
})