import { BellRing, Share, SquarePlus } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { Modal, OverlayBody, OverlayFooter, OverlayHeader } from '@/components/ui/Overlay'
import type { usePushAlerts } from './usePushAlerts'

type PushAlerts = ReturnType<typeof usePushAlerts>

const Step = ({ number, children }: { number: number; children: ReactNode }) => (
  <li className="flex items-start gap-3">
    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-cocoa text-xs font-bold text-paper">
      {number}
    </span>
    <span className="pt-0.5">{children}</span>
  </li>
)

const Body = ({ alerts }: { alerts: PushAlerts }) => {
  switch (alerts.state) {
    case 'on':
      return (
        <p>
          This device buzzes and shows a notification for every new order, even when the admin is
          closed or the phone is locked. Tap the notification to open the order.
        </p>
      )
    case 'needs-home-screen':
      return (
        <div className="flex flex-col gap-3">
          <p>On iPhone, notifications only work from the Home Screen app. It takes a moment:</p>
          <ol className="flex flex-col gap-2.5">
            <Step number={1}>
              In Safari, tap Share <Share className="inline size-4 align-text-bottom" />
            </Step>
            <Step number={2}>
              Tap Add to Home Screen <SquarePlus className="inline size-4 align-text-bottom" />,
              then Add
            </Step>
            <Step number={3}>Open Ugo Admin from your Home Screen and sign in</Step>
            <Step number={4}>Tap the bell at the top and turn on order alerts</Step>
          </ol>
          <p className="text-sm text-muted">Needs iOS 16.4 or later.</p>
        </div>
      )
    case 'blocked':
      return (
        <p>
          Notifications are blocked for the admin on this device. Allow them in the browser or phone
          settings for adminuser.cookedbyugo.com, then come back and turn alerts on.
        </p>
      )
    case 'unsupported':
      return (
        <p>
          This browser cannot show notifications. On Android use Chrome; on iPhone add the admin to
          the Home Screen from Safari.
        </p>
      )
    default:
      return (
        <p>
          Get a notification that buzzes this device for every new order, even when the admin is
          closed or the phone is locked. Turn it on for each phone or computer that should know.
        </p>
      )
  }
}

export const OrderAlertsDialog = ({
  open,
  onClose,
  alerts,
}: {
  open: boolean
  onClose: () => void
  alerts: PushAlerts
}) => (
  <Modal open={open} onClose={onClose} label="Order alerts">
    <OverlayHeader title="Order alerts on this device" onClose={onClose} />
    <OverlayBody className="flex flex-col gap-4 text-[15px] leading-relaxed">
      <div className="grid size-12 place-items-center rounded-2xl bg-jollof/10 text-jollof">
        <BellRing className="size-6" />
      </div>
      <Body alerts={alerts} />
      <p className="rounded-2xl bg-shea px-4 py-3 text-sm">
        If the phone is on silent or Do Not Disturb, it will not ring. Riders do not get these
        alerts.
      </p>
    </OverlayBody>
    <OverlayFooter>
      {alerts.state === 'on' ? (
        <>
          <Button variant="ghost" disabled={alerts.pending} onClick={() => void alerts.turnOff()}>
            Turn off
          </Button>
          <Button disabled={alerts.pending} onClick={() => void alerts.sendTest()}>
            Send a test
          </Button>
        </>
      ) : alerts.state === 'off' ? (
        <Button disabled={alerts.pending} onClick={() => void alerts.turnOn()}>
          {alerts.pending ? 'Turning on...' : 'Turn on order alerts'}
        </Button>
      ) : (
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      )}
    </OverlayFooter>
  </Modal>
)
