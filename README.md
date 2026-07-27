# Harmonic

An ambient sound app for focus, work, and relaxation — built on a Base44 backend.

Play individual sound loops, or tap into one of seven curated Signature Mixes: hand-tuned combinations of two sounds layered together for different moods, from deep focus to high energy.

Free users get a 20-second preview. Premium unlocks full-length playback, multiple simultaneous sounds, and saved custom mixes.

## Structure

base44/               # Backend configuration
├── config.jsonc      # Project settings
└── entities/         # Data schemas
    ├── sound.jsonc    # Sound entity
    ├── mix.jsonc      # Saved mix entity
    └── task.jsonc      # Unused starter entity

src/                  # Frontend code
├── App.jsx           # Main app: sound player, mixes, auth
├── api/              # Base44 client
└── components/ui/    # UI components

## Backend features used

- Full custom authentication: registration, email verification (OTP), login, logout
- User-linked data: saved mixes filtered per logged-in user
- Subscription-gated logic controlling playback length and features

## Development

npm install
npm run dev

## Base44 CLI

base44 login
base44 entities push
base44 deploy