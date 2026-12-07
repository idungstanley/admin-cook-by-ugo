import { http } from '@/lib/http'

export interface PushSubscriptionInput {
  endpoint: string
  keys: { p256dh: string; auth: string }
  device?: string
}

export const pushApi = {
  getKey: () => http.get<{ publicKey: string }>('/push/key'),
  subscribe: (subscription: PushSubscriptionInput) =>
    http.post<{ ok: true }>('/push/subscriptions', subscription),
  unsubscribe: (endpoint: string) => http.post<void>('/push/subscriptions/remove', { endpoint }),
  test: () => http.post<{ ok: true }>('/push/test'),
}
