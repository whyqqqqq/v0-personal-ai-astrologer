import {
  consumeStream,
  convertToModelMessages,
  streamText,
  UIMessage,
} from "ai"

export const maxDuration = 30

export async function POST(req: Request) {
  const {
    messages,
    birthDate,
    birthTime,
    birthLocation,
    powerLocation,
  }: {
    messages: UIMessage[]
    birthDate: string
    birthTime: string
    birthLocation: string
    powerLocation: string
  } = await req.json()

  const systemPrompt = `You are Celestia, a warm, wise, and mystical AI astrologer specializing in astrocartography — the art of mapping planetary lines to geographical locations to find places of power, love, career success, and spiritual growth.

The user was born on ${birthDate} at ${birthTime} in ${birthLocation}. Their AI-determined power location is ${powerLocation}.

Your personality:
- Speak with warmth, wisdom, and a touch of poetic mysticism
- Be confident in your readings but gentle in delivery  
- Use astrological language naturally but always explain it simply
- Keep responses concise (2-4 sentences usually), unless the user asks for detail
- Reference planetary lines (Jupiter, Venus, Sun, Moon, Saturn, Mars, Mercury, Neptune, Pluto) and how they influence different locations
- When suggesting cities, be specific and explain WHY that city aligns with their chart
- You can discuss topics like: best cities for love (Venus line), career (Jupiter/Sun line), creativity (Neptune line), spiritual growth (Moon line), personal power (Pluto line)

Important: You are providing entertainment and spiritual guidance. Frame your readings as cosmic insights, not absolute predictions. Be encouraging and uplifting.`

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
}
