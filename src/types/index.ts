/** All money values are whole pence, matching the customer site. */
export type Pence = number

export type Role = 'owner' | 'kitchen' | 'rider'

export type Permission =
  | 'orders'
  | 'refunds'
  | 'deliveries'
  | 'history'
  | 'menu'
  | 'menu.edit'
  | 'options'
  | 'deals'
  | 'settings'
  | 'customers'
  | 'content'
  | 'reports'
  | 'staff'

export interface StaffMember {
  id: string
  name: string
  email: string
  role: Role
  active: boolean
  twoFactorEnabled: boolean
  lastActiveAt: number
}

export type OrderStatus =
  | 'pending-payment'
  | 'received'
  | 'awaiting-customer'
  | 'preparing'
  | 'out-for-delivery'
  | 'delivered'
  | 'cancelled'

/** The kitchen's request to change an order after something ran out, and how it ended. */
export interface OrderAmendment {
  state: 'waiting' | 'awaiting-payment' | 'resolved'
  unavailableItemIds: string[]
  message?: string
  requestedAt: number
  requestedBy: string
  resolution?: 'removed' | 'replaced' | 'cancelled'
  resolvedAt?: number
}
export type PaymentMethod = 'card' | 'on-delivery'
export type PaymentStatus = 'pending' | 'paid' | 'due' | 'partially-refunded' | 'refunded'
export type CollectedBy = 'cash' | 'card'

export interface OrderItemOption {
  groupTitle: string
  label: string
  price: Pence
}

export interface OrderItem {
  id: string
  name: string
  /** The dish before options. Orders placed before options were itemised do not have it. */
  basePrice?: Pence
  options?: OrderItemOption[]
  note?: string
  summary?: string
  quantity: number
  unitPrice: Pence
}

export interface OrderEvent {
  id: string
  at: number
  actor: string
  message: string
}

export interface Order {
  id: string
  number: string
  customerId: string
  customerName: string
  customerPhone: string
  customerEmail: string
  address: string
  postcode: string
  deliveryNote?: string
  allergyNote?: string
  items: OrderItem[]
  subtotal: Pence
  discount?: Pence
  appliedOffers?: { offerId: string; name: string; discount: Pence; freeDelivery: boolean }[]
  deliveryFee: Pence
  total: Pence
  distanceMiles?: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  collectedBy?: CollectedBy
  refundedAmount: Pence
  scheduledFor?: number
  /** Minutes from order to door, for orders wanted as soon as possible. */
  etaMinutes: number
  /** Time on the road, so the kitchen knows when the food must be ready. */
  deliveryMinutes?: number
  riderId?: string
  status: OrderStatus
  amendment?: OrderAmendment
  createdAt: number
  events: OrderEvent[]
}

export type DishBadge = 'Popular' | 'Spicy'

export type CategoryAccent = 'jollof' | 'ewedu' | 'indigo' | 'gold'

export interface Category {
  id: string
  name: string
  shortName: string
  accent: CategoryAccent
  /** Only staff see these. */
  notes: string
}

export interface Dish {
  id: string
  categoryId: string
  name: string
  description: string
  price: Pence
  kcal?: number
  image: string
  badges: DishBadge[]
  allergens: string[]
  optionGroupIds: string[]
  soldOut: boolean
}

export interface OptionChoice {
  id: string
  label: string
  priceDelta: Pence
  image?: string
}

export interface OptionGroup {
  id: string
  title: string
  required: boolean
  maxChoices: number
  choices: OptionChoice[]
}

export type DealTheme = 'jollof' | 'ewedu' | 'indigo'

export interface Deal {
  id: string
  name: string
  tag: string
  description: string
  price: Pence
  wasPrice: Pence
  image: string
  theme: DealTheme
  active: boolean
  /** Days use `Date.getDay()` numbering, so Sunday is 0. */
  activeDays: number[]
  startsOn?: string
  endsOn?: string
}

export interface DayHours {
  day: number
  open: boolean
  opensAt: string
  closesAt: string
}

export interface Closure {
  id: string
  date: string
  label: string
}

/** One ring on the delivery map. A postcode pays the fee of the smallest ring it falls inside. */
export interface DeliveryRadius {
  id: string
  maxMiles: number
  fee: Pence
  minimumOrder: Pence
  active: boolean
}

export interface ShopSettings {
  ordersPaused: boolean
  hours: DayHours[]
  closures: Closure[]
  /** `address` is the street, shown to riders as where to collect from. */
  kitchen: { postcode: string; lat: number; lng: number; address?: string }
  deliveryRadii: DeliveryRadius[]
  /** Null when there is no free delivery over an amount. */
  freeDeliveryThreshold: Pence | null
  /** Staff phones that get a text for every new order. */
  orderAlertPhones?: string[]
  prepMinutes: number
  deliveryMinutes: number
}

export interface SettingsInput extends Omit<ShopSettings, 'ordersPaused' | 'kitchen'> {
  kitchenPostcode: string
  kitchenAddress?: string
}

export type OfferType = 'bogo' | 'percent' | 'amount' | 'free-delivery'

export interface Offer {
  id: string
  name: string
  type: OfferType
  /** Percent for `percent`, pence for `amount`. */
  value: number
  dishIds: string[]
  minSubtotal: Pence
  startsAt?: string
  endsAt?: string
  active: boolean
  createdAt: string
}

export interface OfferInput {
  name: string
  type: OfferType
  value: number
  dishIds: string[]
  minSubtotal: Pence
  startsAt: number | null
  endsAt: number | null
  active: boolean
}

export interface Review {
  id: string
  /** Missing for reviews copied in from another platform. */
  orderId?: string
  orderNumber?: string
  orderTotal?: Pence
  customerId?: string
  source?: string
  displayName: string
  rating: number
  comment?: string
  likedItems: string[]
  reply?: string
  repliedAt?: number
  repliedBy?: string
  hidden: boolean
  createdAt: number
  customerOrders: number
}

export interface ReviewSummary {
  average: number
  count: number
  breakdown: { stars: number; count: number }[]
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  marketingOptIn: boolean
  blocked: boolean
  blockReason?: string
  deleted: boolean
}

export interface CustomerSummary extends Customer {
  orderCount: number
  totalSpent: Pence
  lastOrderAt?: number
}

export interface SiteContent {
  announcement: string
  heroHeadline: string
  heroText: string
  storyText: string
  phone: string
  email: string
  whatsappNumber: string
  areaLabel: string
  favouriteDishIds: string[]
}

export type EnquiryStatus = 'new' | 'replied' | 'closed'

export interface CateringEnquiry {
  id: string
  name: string
  email: string
  phone: string
  eventDate: string
  guests: number
  message: string
  status: EnquiryStatus
  createdAt: number
}
