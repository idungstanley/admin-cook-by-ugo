import { useNavigate } from '@tanstack/react-router'
import { BellRing } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useAlarmStore } from '@/stores/alarm.store'

/** Pinned to the top while the alarm rings, with the order and a way to stop it. */
export const NewOrderBanner = () => {
  const ringing = useAlarmStore((state) => state.ringing)
  const silence = useAlarmStore((state) => state.silence)
  const navigate = useNavigate()
  const [first] = ringing
  if (!first) return null
  const others = ringing.length - 1

  return (
    <div
      role="alert"
      className="fixed inset-x-0 top-0 z-50 flex flex-wrap items-center gap-3 bg-jollof px-4 py-3 text-white shadow-float md:px-6 lg:left-sidebar print:hidden"
    >
      <BellRing className="size-6 shrink-0 animate-pulse" />
      <p className="min-w-0 flex-1 text-[15px] font-semibold leading-snug">
        New order {first.number} from {first.customerName}
        {others > 0 && ` and ${others} more`}
      </p>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="dark"
          onClick={() => {
            silence([first.id])
            void navigate({ to: '/orders/$orderId', params: { orderId: first.id } })
          }}
        >
          Open
        </Button>
        <Button size="sm" className="bg-white text-jollof hover:bg-shea" onClick={() => silence()}>
          Seen, stop ringing
        </Button>
      </div>
    </div>
  )
}
