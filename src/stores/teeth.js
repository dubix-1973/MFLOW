// stores/teeth.js
import { defineStore } from 'pinia'

const TOOTH_TABLE_ITEMS = Object.freeze([
  { ToothID: 1, ToothNumberADA: 1, ToothImage: [1], ToothNumberFDI: 18 },
  { ToothID: 2, ToothNumberADA: 2, ToothImage: [1], ToothNumberFDI: 17 },
  { ToothID: 3, ToothNumberADA: 3, ToothImage: [1], ToothNumberFDI: 16 },
  { ToothID: 4, ToothNumberADA: 4, ToothImage: [2], ToothNumberFDI: 15 },
  { ToothID: 5, ToothNumberADA: 5, ToothImage: [2], ToothNumberFDI: 14 },
  { ToothID: 6, ToothNumberADA: 6, ToothImage: [3], ToothNumberFDI: 13 },
  { ToothID: 7, ToothNumberADA: 7, ToothImage: [4], ToothNumberFDI: 12 },
  { ToothID: 8, ToothNumberADA: 8, ToothImage: [4], ToothNumberFDI: 11 },
  { ToothID: 9, ToothNumberADA: 9, ToothImage: [4], ToothNumberFDI: 21 },
  { ToothID: 10, ToothNumberADA: 10, ToothImage: [4], ToothNumberFDI: 22 },
  { ToothID: 11, ToothNumberADA: 11, ToothImage: [3], ToothNumberFDI: 23 },
  { ToothID: 12, ToothNumberADA: 12, ToothImage: [4], ToothNumberFDI: 24 },
  { ToothID: 13, ToothNumberADA: 13, ToothImage: [4], ToothNumberFDI: 25 },
  { ToothID: 14, ToothNumberADA: 14, ToothImage: [1], ToothNumberFDI: 26 },
  { ToothID: 15, ToothNumberADA: 15, ToothImage: [1], ToothNumberFDI: 27 },
  { ToothID: 16, ToothNumberADA: 16, ToothImage: [1], ToothNumberFDI: 28 },

  { ToothID: 32, ToothNumberADA: 32, ToothImage: [5], ToothNumberFDI: 48 },
  { ToothID: 31, ToothNumberADA: 31, ToothImage: [5], ToothNumberFDI: 47 },
  { ToothID: 30, ToothNumberADA: 30, ToothImage: [5], ToothNumberFDI: 46 },
  { ToothID: 29, ToothNumberADA: 29, ToothImage: [2, "y"], ToothNumberFDI: 45 },
  { ToothID: 28, ToothNumberADA: 28, ToothImage: [2, "y"], ToothNumberFDI: 44 },
  { ToothID: 27, ToothNumberADA: 27, ToothImage: [3, "y"], ToothNumberFDI: 43 },
  { ToothID: 26, ToothNumberADA: 26, ToothImage: [4, "y"], ToothNumberFDI: 42 },
  { ToothID: 25, ToothNumberADA: 25, ToothImage: [4, "y"], ToothNumberFDI: 41 },
  { ToothID: 24, ToothNumberADA: 24, ToothImage: [4, "y"], ToothNumberFDI: 31 },
  { ToothID: 23, ToothNumberADA: 23, ToothImage: [4, "y"], ToothNumberFDI: 32 },
  { ToothID: 22, ToothNumberADA: 22, ToothImage: [3, "y"], ToothNumberFDI: 33 },
  { ToothID: 21, ToothNumberADA: 21, ToothImage: [2, "y"], ToothNumberFDI: 34 },
  { ToothID: 20, ToothNumberADA: 20, ToothImage: [2, "y"], ToothNumberFDI: 35 },
  { ToothID: 19, ToothNumberADA: 19, ToothImage: [5, "x"], ToothNumberFDI: 36 },

  { ToothID: 18, ToothNumberADA: 18, ToothImage: [5, "x"], ToothNumberFDI: 37 },
  { ToothID: 17, ToothNumberADA: 17, ToothImage: [5, "x"], ToothNumberFDI: 38 }

].map(Object.freeze))

const BY_ID = new Map(TOOTH_TABLE_ITEMS.map((t) => [t.ToothID, t]))

export const useTeethStore = defineStore('teeth', {
  getters: {
    toothTableItems: () => TOOTH_TABLE_ITEMS,
    toothById: () => (id) => BY_ID.get(Number(id)),
    fdiNumber: () => (id) => BY_ID.get(Number(id))?.ToothNumberFDI,
    adaNumber: () => (id) => BY_ID.get(Number(id))?.ToothNumberADA
  },
})

