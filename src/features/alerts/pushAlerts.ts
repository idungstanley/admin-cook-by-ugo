import { pushApi } from '@/services/push/push.api'

/**
 * Phone notifications for new orders (Web Push). On iPhone they only work once the admin is
 * added to the Home Screen and opened from there.
 */

export type PushState =
  | 'unsupported'
  /** iPhone or iPad in Safari: needs Add to Home Screen first. */
  | 'needs-home-screen'
  | 'blocked'
  | 'off'
  | 'on'

const isAppleMobile = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)

const isInstalled = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

const supported = () =>
  'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

export const registerServiceWorker = () =>
  'serviceWorker' in navigator
    ? navigator.serviceWorker.register('/sw.js').catch(() => undefined)
    : Promise.resolve(undefined)

const currentSubscription = async () => {
  const registration = await navigator.serviceWorker.getRegistration('/')
  return (await registration?.pushManager.getSubscription()) ?? null
}

export const getPushState = async (): Promise<PushState> => {
  if (!supported()) return isAppleMobile() && !isInstalled() ? 'needs-home-screen' : 'unsupported'
  if (Notification.permission === 'denied') return 'blocked'
  if (Notification.permission !== 'granted') return 'off'
  return (await currentSubscription()) ? 'on' : 'off'
}

/** The server key arrives as base64url, and the browser wants raw bytes. */
const toBytes = (base64Url: string) => {
  const base64 = (base64Url + '='.repeat((4 - (base64Url.length % 4)) % 4))
    .replace(/-/g, '+')
    .replace(/_/g, '/')
  return Uint8Array.from(atob(base64), (character) => character.charCodeAt(0))
}

const deviceName = () => {
  const agent = navigator.userAgent
  const device = /iPhone/.test(agent)
    ? 'iPhone'
    : /iPad/.test(agent)
      ? 'iPad'
      : /Android/.test(agent)
        ? 'Android'
        : /Mac/.test(agent)
          ? 'Mac'
          : /Windows/.test(agent)
            ? 'Windows'
            : 'Device'
  return `${device} · ${new Date().toLocaleDateString('en-GB')}`
}

/** Must run from a tap, because browsers only ask for permission after one. */
export const turnOnPush = async (): Promise<PushState> => {
  if (!supported()) return getPushState()
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return permission === 'denied' ? 'blocked' : 'off'

  const registration = (await registerServiceWorker()) ?? (await navigator.serviceWorker.ready)
  await navigator.serviceWorker.ready
  const { publicKey } = await pushApi.getKey()
  const existing = await registration.pushManager.getSubscription()
  const subscription =
    existing ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: toBytes(publicKey),
    }))
  const { endpoint, keys } = subscription.toJSON()
  if (!endpoint || !keys?.p256dh || !keys.auth) throw new Error('This browser gave no push address')
  await pushApi.subscribe({
    endpoint,
    keys: { p256dh: keys.p256dh, auth: keys.auth },
    device: deviceName(),
  })
  return 'on'
}

export const turnOffPush = async (): Promise<PushState> => {
  const subscription = await currentSubscription()
  if (subscription) {
    await pushApi.unsubscribe(subscription.endpoint).catch(() => undefined)
    await subscription.unsubscribe()
  }
  return getPushState()
}
