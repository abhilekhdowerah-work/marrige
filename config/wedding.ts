/**
 * Central wedding details. Replace null/empty placeholders with confirmed facts.
 * Keep names, dates, venues and family/contact data out of translation files.
 */
export const weddingContent = {
  couple: { brideName: "", groomName: "" },
  wedding: { date: null as string | null, venue: null as string | null, address: null as string | null },
  events: [
    { id: "engagement", date: null as string | null, time: null as string | null, venue: null as string | null, description: null as string | null },
    { id: "wedding", date: null as string | null, time: null as string | null, venue: null as string | null, description: null as string | null }
  ],
  families: {
    bride: { members: [] as string[] },
    groom: { members: [] as string[] }
  },
  contact: { email: null as string | null, phone: null as string | null }
} as const;
