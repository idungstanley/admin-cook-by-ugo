import { useCallback, useEffect, useState } from 'react'
import { pushApi } from '@/services/push/push.api'
import { useToastStore } from '@/stores/toast.store'
import { getPushState, turnOffPush, turnOnPush, type PushState } from './pushAlerts'

/** This device's notification state, with the actions to change it. */
export const usePushAlerts = () => {
  const [state, setState] = useState<PushState | null>(null)
  const [pending, setPending] = useState(false)
  const toast = useToastStore((store) => store.push)

  useEffect(() => {
    void getPushState().then(setState)
  }, [])

  const run = useCallback(
    async (action: () => Promise<PushState | void>, success?: string) => {
      setPending(true)
      try {
        const next = await action()
        if (next) setState(next)
        if (success) toast(success)
      } catch (error) {
        toast(
          error instanceof Error ? error.message : 'That did not work. Please try again.',
          'error',
        )
      } finally {
        setPending(false)
      }
    },
    [toast],
  )

  return {
    state,
    pending,
    turnOn: () => run(turnOnPush),
    turnOff: () => run(turnOffPush, 'Order alerts are off on this device'),
    sendTest: () =>
      run(async () => {
        await pushApi.test()
      }, 'Test sent. It should appear in a few seconds.'),
  }
}
