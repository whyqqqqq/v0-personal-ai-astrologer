import { generateText, Output } from "ai"
import { z } from "zod"

export const maxDuration = 30

const PowerLocationSchema = z.object({
  city: z.string().describe("The name of the city"),
  country: z.string().describe("The country the city is in"),
  planetaryLine: z.string().describe("The planetary line (e.g. Jupiter, Venus, Sun, Moon, Saturn, Mars)"),
  description: z.string().describe("A 2-3 sentence mystical description of why this is their power location, referencing astrocartography concepts"),
  theme: z.string().describe("A short 2-4 word cosmic theme for this location, e.g. 'Abundance & Growth' or 'Creative Awakening'"),
})

export async function POST(req: Request) {
  const { date, time, location } = await req.json()

  const result = await generateText({
    model: "openai/gpt-4o-mini",
    output: Output.object({ schema: PowerLocationSchema }),
    prompt: `You are a mystical astrocartography expert. Based on the following birth details, determine the user's ultimate "Power Location" — a single city in the world where their planetary lines converge for maximum life potential.

Birth Date: ${date}
Birth Time: ${time}
Birth Location: ${location}

Choose an interesting, real city that would be compelling and inspiring. Consider the planetary lines (Jupiter for abundance, Venus for love, Sun for vitality, Moon for emotional fulfillment, etc.) and pick one that creates a powerful narrative. The city should be somewhat unexpected and exciting — not the most obvious choice.

Return the power location data.`,
  })

  return Response.json(result.output)
}
