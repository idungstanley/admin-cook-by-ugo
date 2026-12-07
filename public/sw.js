// Shows new-order notifications, even when the admin is closed or the phone is locked.

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('push', (event) => {
  let message = { title: 'New order', body: 'Open the admin to see it.', url: '/orders', tag: 'order' }
  try {
    message = { ...message, ...event.data.json() }
  } catch {
    // A message without JSON still shows the default text.
  }
  event.waitUntil(
    self.registration.showNotification(message.title, {
      body: message.body,
      tag: message.tag,
      // Buzz again even if a notification with this tag is already showing.
      renotify: true,
      // Stays on screen until someone taps or dismisses it.
      requireInteraction: true,
      vibrate: [400, 200, 400, 200, 400],
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-96.png',
      data: { url: message.url },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = new URL(event.notification.data?.url ?? '/orders', self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      const open = windows.find((client) => client.url.startsWith(self.location.origin))
      if (open) return open.focus().then(() => open.navigate(url))
      return self.clients.openWindow(url)
    }),
  )
})
