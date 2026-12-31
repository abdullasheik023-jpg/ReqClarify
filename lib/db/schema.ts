import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core";

/**
 * Short, unguessable share links for generated project briefs.
 * The brief itself is stored compressed (see lib/brief-codec.ts) so a link
 * always resolves to exactly the brief the owner saw when they shared it.
 */
export const briefLinks = pgTable(
  "brief_links",
  {
    id: text("id").primaryKey(),
    payload: text("payload").notNull(),
    domainId: text("domain_id").notNull(),
    title: text("title").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (table) => [index("brief_links_expires_at_idx").on(table.expiresAt)],
);

export type BriefLinkRow = typeof briefLinks.$inferSelect;
