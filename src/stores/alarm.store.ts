import { create } from 'zustand'

export interface RingingOrder {
  id: string
  number: string
  customerName: string
}

interface AlarmState {
  /** New orders nobody has looked at yet. The alarm rings while this is not empty. */
  ringing: RingingOrder[]
  ring: (orders: RingingOrder[]) => void
  /** Stops ringing for these orders, or for all of them when no ids are given. */
  silence: (ids?: string[]) => void
}

export const useAlarmStore = create<AlarmState>()((set) => ({
  ringing: [],
  ring: (orders) =>
    set((state) => ({
      ringing: [
        ...state.ringing,
        ...orders.filter(({ id }) => !state.ringing.some((ringing) => ringing.id === id)),
      ],
    })),
  silence: (ids) =>
    set((state) => ({
      ringing: ids ? state.ringing.filter(({ id }) => !ids.includes(id)) : [],
    })),
}))
