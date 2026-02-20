import { generateText, Output } from "ai"
import { z } from "zod"

export const maxDuration = 30

const InputSchema = z.object({
  date: z.string().max(20).regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  time: z.string().max(10).regex(/^\d{2}:\d{2}$/, "Invalid time format"),
  location: z.string().min(1).max(200),
})

const PowerLocationSchema = z.object({
  city: z.string().describe("The name of the city"),
  country: z.string().describe("The country the city is in"),
  planetaryLine: z.string().describe("The planetary line (e.g. Jupiter, Venus, Sun, Moon, Saturn, Mars)"),
  description: z.string().describe("A 2-3 sentence mystical description of why this is their power location, referencing astrocartography concepts"),
  theme: z.string().describe("A short 2-4 word cosmic theme for this location, e.g. 'Abundance & Growth' or 'Creative Awakening'"),
})

function sanitizeForPrompt(input: string): string {
  return input
    .replace(/[<>{}[\]\\]/g, "")
    .replace(/\n/g, " ")
    .trim()
    .slice(0, 200)
}

const POWER_LOCATIONS = [
  { city: "Kyoto", country: "Japan", planetaryLine: "Jupiter", description: "Your Jupiter line passes directly through this ancient city of temples and transformation. Here, the planet of expansion and abundance activates your chart's house of higher purpose, opening doors to wisdom and prosperity that align with your soul's deepest calling.", theme: "Abundance & Wisdom" },
  { city: "Reykjavik", country: "Iceland", planetaryLine: "Moon", description: "Your lunar line illuminates this land of fire and ice, awakening profound emotional clarity. The Moon's energy here amplifies your intuitive gifts, creating a sanctuary where your inner world finds perfect harmony with the raw beauty of nature.", theme: "Emotional Awakening" },
  { city: "Lisbon", country: "Portugal", planetaryLine: "Venus", description: "Your Venus line cascades through this sun-drenched city of soul and saudade. Here, the planet of love and beauty activates your deepest capacity for connection, creativity, and a life rich with artistic inspiration and romantic destiny.", theme: "Love & Creative Fire" },
  { city: "Medellín", country: "Colombia", planetaryLine: "Sun", description: "Your Sun line blazes through the City of Eternal Spring, igniting your core vitality and personal power. This is where your authentic self shines brightest — a place of reinvention, confidence, and magnetic energy that draws success to you effortlessly.", theme: "Radiant Power" },
  { city: "Marrakech", country: "Morocco", planetaryLine: "Neptune", description: "Your Neptune line weaves through this mystical crossroads of ancient civilizations. Here, the planet of dreams and transcendence dissolves the boundaries of ordinary reality, inviting you into a life of spiritual depth, creative vision, and enchantment.", theme: "Mystic Vision" },
  { city: "Cape Town", country: "South Africa", planetaryLine: "Pluto", description: "Your Pluto line surges through this city where two oceans meet at the edge of a continent. The planet of transformation and rebirth activates your deepest reserves of personal power here, catalyzing a profound metamorphosis of self.", theme: "Deep Transformation" },
  { city: "Queenstown", country: "New Zealand", planetaryLine: "Mars", description: "Your Mars line charges through this adventure capital surrounded by dramatic peaks and crystalline lakes. The warrior planet ignites your courage and drive here, empowering you to conquer fears and channel bold, decisive energy into every pursuit.", theme: "Fearless Drive" },
  { city: "Prague", country: "Czech Republic", planetaryLine: "Mercury", description: "Your Mercury line threads through this city of spires and intellectual renaissance. The planet of communication and wit activates your sharpest mental faculties here, making it a place where brilliant ideas flow and your voice carries extraordinary influence.", theme: "Brilliant Expression" },
  { city: "Buenos Aires", country: "Argentina", planetaryLine: "Venus", description: "Your Venus line dances through this passionate capital of tango and artistic fervor. Here, the planet of love and beauty stirs your heart's deepest desires, weaving a life of romantic intensity, soulful expression, and magnetic allure.", theme: "Passionate Heart" },
  { city: "Tallinn", country: "Estonia", planetaryLine: "Saturn", description: "Your Saturn line anchors into this medieval gem of Northern Europe where ancient walls meet digital innovation. The planet of discipline and mastery structures your highest ambitions here, building a foundation for lasting legacy and profound achievement.", theme: "Enduring Legacy" },
  { city: "Chiang Mai", country: "Thailand", planetaryLine: "Jupiter", description: "Your Jupiter line arcs through this serene city cradled by misty mountains and golden temples. The planet of expansion blesses you here with spiritual abundance, meaningful growth, and a rare alignment between inner peace and outward prosperity.", theme: "Sacred Expansion" },
  { city: "Dubrovnik", country: "Croatia", planetaryLine: "Sun", description: "Your Sun line illuminates this jewel of the Adriatic where ancient stone walls embrace the shimmering sea. Here, solar energy activates your most radiant self — a place of vitality, recognition, and a life that feels like it was written in the stars.", theme: "Golden Vitality" },
]

function hashBirthData(date: string, time: string, location: string): number {
  const str = `${date}-${time}-${location}`
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash)
}

export async function POST(req: Request) {
  const body = await req.json()
  const parsed = InputSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: "Invalid input" }, { status: 400 })
  }

  const { date, time, location } = parsed.data
  const safeDate = sanitizeForPrompt(date)
  const safeTime = sanitizeForPrompt(time)
  const safeLocation = sanitizeForPrompt(location)

  try {
    const result = await generateText({
      model: "openai/gpt-4o-mini",
      output: Output.object({ schema: PowerLocationSchema }),
      prompt: `You are a mystical astrocartography expert. Based on the following birth details, determine the user's ultimate "Power Location" — a single city in the world where their planetary lines converge for maximum life potential.

Birth Date: ${safeDate}
Birth Time: ${safeTime}
Birth Location: ${safeLocation}

Choose an interesting, real city that would be compelling and inspiring. Consider the planetary lines (Jupiter for abundance, Venus for love, Sun for vitality, Moon for emotional fulfillment, etc.) and pick one that creates a powerful narrative. The city should be somewhat unexpected and exciting — not the most obvious choice.

Return the power location data.`,
    })

    return Response.json(result.output)
  } catch {
    const index = hashBirthData(date, time, location) % POWER_LOCATIONS.length
    return Response.json(POWER_LOCATIONS[index])
  }
}
