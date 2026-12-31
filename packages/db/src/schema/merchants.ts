import { relations } from 'drizzle-orm'
import {
  type AnyPgColumn,
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core'
import { coupons } from './coupons'
import { ctas } from './ctas'
import { games } from './games'
import { players } from './players'

export const merchantCategoryEnum = pgEnum('merchant_category', [
  'restaurant',
  'cafe',
  'bar',
  'retail',
  'salon',
  'gym',
  'entertainment',
  'hotel',
  'other',
])

export const subscriptionTierEnum = pgEnum('subscription_tier', [
  'free',
  'starter',
  'pro',
  'enterprise',
])

export const merchants = pgTable('merchants', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  category: merchantCategoryEnum('category').notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  logoUrl: text('logo_url'),
  address: jsonb('address')
    .notNull()
    .$type<{
      street: string
      city: string
      postalCode: string
      country: string
      latitude?: number
      longitude?: number
    }>(),
  timezone: varchar('timezone', { length: 50 }).notNull().default('Europe/Paris'),
  subscriptionTier: subscriptionTierEnum('subscription_tier').notNull().default('free'),
  stripeCustomerId: text('stripe_customer_id'),
  stripeSubscriptionId: text('stripe_subscription_id'),
  primaryColor: varchar('primary_color', { length: 7 }).default('#6366f1'),
  secondaryColor: varchar('secondary_color', { length: 7 }).default('#ec4899'),
  backgroundUrl: text('background_url'),
  description: text('description'),
  validationPin: varchar('validation_pin', { length: 6 }).notNull().default('0000'),
  disabled: boolean('disabled').notNull().default(false),
  showLogo: boolean('show_logo').notNull().default(true),
  showName: boolean('show_name').notNull().default(true),
  language: varchar('language', { length: 5 }).notNull().default('en'),
  atmosphere: varchar('atmosphere', { length: 30 }).notNull().default('joyful'),
  ctaMode: varchar('cta_mode', { length: 20 }).notNull().default('one_and_done'),
  cooldownHours: integer('cooldown_hours').notNull().default(24),
  maxWinsPerPeriod: integer('max_wins_per_period').notNull().default(5),
  winPeriodDays: integer('win_period_days').notNull().default(7),
  customColor1: varchar('custom_color1', { length: 7 }),
  customColor2: varchar('custom_color2', { length: 7 }),
  customColor3: varchar('custom_color3', { length: 7 }),
  /** Game served on the main URL (/slug). Other games use /slug?game=<id>. */
  defaultGameId: text('default_game_id').references((): AnyPgColumn => games.id, {
    onDelete: 'set null',
  }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const merchantRelations = relations(merchants, ({ many }) => ({
  games: many(games),
  ctas: many(ctas),
  coupons: many(coupons),
  players: many(players),
}))
