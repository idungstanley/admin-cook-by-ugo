import { useEffect, useRef } from 'react'
import { playOrderRing } from '@/lib/chime'
import { useActiveOrders } from '@/services/orders/orders.queries'
import { useAlarmStore } from '@/stores/alarm.store'
import { useToastStore } from '@/stores/toast.store'
import { useUiStore } from '@/stores/ui.store'

const RING_EVERY_MS = 4000
const VIBRATION = [400, 200, 400]

/**
 * New paid orders start an alarm that rings every few seconds until someone taps Seen,
 * opens the order, or moves it on from any device.
 */
export const useNewOrderAlert = () => {
  const { data: orders } = useActiveOrders()
  const toast = useToastStore((state) => state.push)
  const soundEnabled = useUiStore((state) => state.soundEnabled)
  const ringing = useAlarmStore((state) => state.ringing)
  const ring = useAlarmStore((state) => state.ring)
  const silence = useAlarmStore((state) => state.silence)
  const seenIds = useRef<Set<string> | null>(null)

  useEffect(() => {
    if (!orders) return
    const isNew = ({ status }: { status: string }) => status === 'received'
    const arrived = seenIds.current
      ? orders.filter(({ id, status }) => !seenIds.current?.has(id) && isNew({ status }))
      : []
    // Unpaid card orders are not counted as seen, so they ring once payment goes through.
    seenIds.current = new Set(orders.filter(isNew).map(({ id }) => id))

    // Someone moved an order on, here or on another device: it stops ringing.
    const stillNew = new Set(orders.filter(isNew).map(({ id }) => id))
    const handled = useAlarmStore
      .getState()
      .ringing.filter(({ id }) => !stillNew.has(id))
      .map(({ id }) => id)
    if (handled.length) silence(handled)

    if (arrived.length === 0) return
    ring(arrived.map(({ id, number, customerName }) => ({ id, number, customerName })))
    arrived.forEach(({ number, customerName }) => toast(`New order ${number} from ${customerName}`))
  }, [orders, ring, silence, toast])

  const isRinging = ringing.length > 0
  useEffect(() => {
    if (!isRinging) return
    const alarm = () => {
      if (soundEnabled) playOrderRing()
      // Phones only allow vibration after the page has been tapped.
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(VIBRATION)
    }
    alarm()
    const timer = window.setInterval(alarm, RING_EVERY_MS)
    return () => window.clearInterval(timer)
  }, [isRinging, soundEnabled])
}
