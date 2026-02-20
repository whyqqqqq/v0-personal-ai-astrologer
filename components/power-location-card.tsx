"use client"

import { MapPin, Star } from "lucide-react"

interface PowerLocationData {
  city: string
  country: string
  planetaryLine: string
  description: string
  theme: string
}

interface PowerLocationCardProps {
  data: PowerLocationData
}

export function PowerLocationCard({ data }: PowerLocationCardProps) {
  return (
    <div className="relative w-full max-w-lg mx-auto animate-float">
      {/* Glow backdrop */}
      <div
        className="absolute -inset-3 rounded-3xl animate-glow-pulse blur-xl"
        style={{
          background: 'linear-gradient(135deg, var(--glow-primary), var(--glow-accent))',
          opacity: 0.3,
        }}
        aria-hidden="true"
      />

      {/* Card */}
      <div className="relative rounded-2xl border border-primary/20 bg-card/80 backdrop-blur-xl p-8 flex flex-col items-center gap-6">
        {/* Top badge */}
        <div className="flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5">
          <Star className="h-3.5 w-3.5 text-primary" />
          <span className="text-xs font-semibold tracking-widest uppercase text-primary">
            Your Power Location
          </span>
        </div>

        {/* City name */}
        <div className="text-center">
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground tracking-tight text-balance leading-tight">
            {data.city}
          </h2>
          <p className="mt-1 text-lg text-muted-foreground">{data.country}</p>
        </div>

        {/* Planetary line info */}
        <div className="flex items-center gap-2 rounded-xl bg-accent/10 border border-accent/20 px-5 py-2.5">
          <MapPin className="h-4 w-4 text-accent" />
          <span className="text-sm font-semibold text-accent">
            {data.planetaryLine} Line
          </span>
        </div>

        {/* Theme */}
        <p className="text-sm font-medium tracking-widest uppercase text-primary/70">
          {data.theme}
        </p>

        {/* Description */}
        <p className="text-center text-base leading-relaxed text-muted-foreground max-w-sm">
          {data.description}
        </p>

        {/* Decorative shimmer line */}
        <div
          className="w-24 h-0.5 rounded-full animate-shimmer"
          style={{
            background: 'linear-gradient(90deg, transparent, var(--glow-primary), var(--glow-accent), transparent)',
          }}
          aria-hidden="true"
        />
      </div>
    </div>
  )
}
