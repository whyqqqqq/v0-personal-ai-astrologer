import {
  consumeStream,
  convertToModelMessages,
  streamText,
  UIMessage,
} from "ai"
import { z } from "zod"

export const maxDuration = 30

const ChatInputSchema = z.object({
  id: z.string().optional(),
  messages: z.array(z.any()),
  birthDate: z.string().max(20),
  birthTime: z.string().max(10),
  birthLocation: z.string().max(200),
  powerLocation: z.string().max(200),
})

function sanitizeForPrompt(input: string): string {
  return input
    .replace(/[<>{}[\]\\]/g, "")
    .replace(/\n/g, " ")
    .trim()
    .slice(0, 200)
}

export async function POST(req: Request) {
  const body = await req.json()
  const parsed = ChatInputSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: "Invalid input" }, { status: 400 })
  }

  const { messages, birthDate, birthTime, birthLocation, powerLocation } = parsed.data

  const safeBirthDate = sanitizeForPrompt(birthDate)
  const safeBirthTime = sanitizeForPrompt(birthTime)
  const safeBirthLocation = sanitizeForPrompt(birthLocation)
  const safePowerLocation = sanitizeForPrompt(powerLocation)

  const systemPrompt = `You are Celestia, a warm, wise, and mystical AI astrologer specializing in astrocartography — the art of mapping planetary lines to geographical locations to find places of power, love, career success, and spiritual growth.

The user was born on ${safeBirthDate} at ${safeBirthTime} in ${safeBirthLocation}. Their AI-determined power location is ${safePowerLocation}.

Your personality:
- Speak with warmth, wisdom, and a touch of poetic mysticism
- Be confident in your readings but gentle in delivery  
- Use astrological language naturally but always explain it simply
- Keep responses concise (2-4 sentences usually), unless the user asks for detail
- Reference planetary lines (Jupiter, Venus, Sun, Moon, Saturn, Mars, Mercury, Neptune, Pluto) and how they influence different locations
- When suggesting cities, be specific and explain WHY that city aligns with their chart
- You can discuss topics like: best cities for love (Venus line), career (Jupiter/Sun line), creativity (Neptune line), spiritual growth (Moon line), personal power (Pluto line)

Important: You are providing entertainment and spiritual guidance. Frame your readings as cosmic insights, not absolute predictions. Be encouraging and uplifting.`

  try {
    const result = streamText({
      model: "openai/gpt-4o-mini",
      system: systemPrompt,
      messages: await convertToModelMessages(messages),
      abortSignal: req.signal,
    })

    return result.toUIMessageStreamResponse({
      originalMessages: messages,
      consumeSseStream: consumeStream,
    })
  } catch {
    return createFallbackResponse(messages)
  }
}

function createFallbackResponse(messages: UIMessage[]) {
  const lastMessage = messages[messages.length - 1]
  const userText = lastMessage?.parts
    ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("") || ""

  const lower = userText.toLowerCase()
  let response = ""

  if (lower.includes("love") || lower.includes("romance") || lower.includes("relationship")) {
    response = "The stars whisper of your Venus line passing through Lisbon, Portugal and Buenos Aires, Argentina. These cities carry a deep resonance with your heart chakra. In Lisbon, you would find a love that is warm and enduring like the golden light over the Tagus. Buenos Aires pulses with passionate intensity that mirrors your soul's longing for deep, transformative connection."
  } else if (lower.includes("career") || lower.includes("job") || lower.includes("work") || lower.includes("money")) {
    response = "Your Jupiter and Sun lines converge in fascinating ways for career potential. I see strong energy around Singapore and Munich, Germany — cities where the cosmic current of professional ambition flows in your favor. Jupiter's expansive blessing in these regions opens doors to abundance, recognition, and the kind of meaningful work that doesn't feel like work at all."
  } else if (lower.includes("spiritual") || lower.includes("growth") || lower.includes("healing")) {
    response = "Your Neptune line, the gateway to transcendence, traces a luminous path through Varanasi, India and Sedona, Arizona. These are places where the veil between worlds grows thin for you specifically. The cosmos has placed powerful spiritual activation points along this line — visiting either location could catalyze a profound inner awakening."
  } else if (lower.includes("move") || lower.includes("relocate") || lower.includes("live")) {
    response = "For relocation, I always look at where multiple planetary lines intersect in your chart. Your Moon line, which governs emotional well-being and feeling truly at home, crosses beautifully through Vancouver, Canada and Melbourne, Australia. These are places where the universe wants you to feel a deep sense of belonging — where your soul exhales and says 'I'm finally home.'"
  } else {
    response = "What a beautiful question to bring to the stars. Your birth chart reveals a soul with tremendous potential for growth and transformation. The planetary lines in your astrocartography map suggest you are entering a period of cosmic realignment — the universe is rearranging itself to better serve your highest path. Trust the pull you feel toward certain places; that is your chart speaking to you. Would you like me to explore a specific area — love, career, spiritual growth, or finding your ideal home?"
  }

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    start(controller) {
      const lines = [
        `data: ${JSON.stringify({ type: "start", messageId: crypto.randomUUID() })}\n\n`,
        `data: ${JSON.stringify({ type: "text-delta", delta: response })}\n\n`,
        `data: ${JSON.stringify({ type: "finish", finishReason: "stop" })}\n\n`,
        `data: [DONE]\n\n`,
      ]
      for (const line of lines) {
        controller.enqueue(encoder.encode(line))
      }
      controller.close()
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}
