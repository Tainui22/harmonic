import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Play, Pause, Heart, Lock } from "lucide-react";

const Sound = base44.entities.Sound;
const Mix = base44.entities.Mix;

const SOUND_LIBRARY = [
  { key: "harmonic_tone", name: "Harmonic Tone", desc: "Sustained harmonic loop", file: "/sounds/1.mp3", premium: false },
  { key: "melodic_loop", name: "Melodic Loop", desc: "Gentle melodic ambience", file: "/sounds/2.mp3", premium: true },
  { key: "soft_pulse", name: "Soft Pulse", desc: "Slow 75bpm drum loop", file: "/sounds/3.mp3", premium: true },
  { key: "street_beat", name: "Street Beat", desc: "Steady 85bpm drum loop", file: "/sounds/4.mp3", premium: true },
  { key: "deep_drive_drums", name: "Deep Drive", desc: "Energetic 130bpm drum loop", file: "/sounds/5.mp3", premium: true },
  { key: "relaxing_loop", name: "Relaxing Loop", desc: "Warm, easy-going loop", file: "/sounds/6.mp3", premium: true },
  { key: "indie_guitar", name: "Indie Guitar", desc: "Bright acoustic guitar loop", file: "/sounds/7.mp3", premium: true },
  { key: "emotional_guitar", name: "Emotional Guitar", desc: "Warm, emotive guitar loop", file: "/sounds/8.mp3", premium: true },
  { key: "guitar_doodle", name: "Guitar Doodle", desc: "Loose, afternoon guitar sketch", file: "/sounds/9.mp3", premium: true },
  { key: "pure_harmonics", name: "Pure Harmonics", desc: "Clean harmonic tones", file: "/sounds/10.mp3", premium: true },
  { key: "vocal_harmony_tape", name: "Vocal Harmony (Tape)", desc: "Warm vocal harmony, tape texture", file: "/sounds/11.mp3", premium: true },
  { key: "sung_harmony", name: "Sung Harmony", desc: "Soft sung harmonic layers", file: "/sounds/12.mp3", premium: true },
  { key: "lively_c", name: "Lively C", desc: "Bright, lively tonal loop", file: "/sounds/13.mp3", premium: true },
  { key: "contact_harmony", name: "Contact Harmony", desc: "Textured harmonic samples", file: "/sounds/14.mp3", premium: true },
  { key: "vocal_harmony", name: "Vocal Harmony", desc: "Gentle female vocal harmony", file: "/sounds/15.ogg", premium: true },
];

const SIGNATURE_MIXES = [
  {
    key: "deep_focus",
    name: "Deep Focus",
    desc: "Minimal and calm — for work or study",
    tracks: [
      { file: "/sounds/1.mp3", volume: 0.35 },
      { file: "/sounds/6.mp3", volume: 0.6 },
    ],
  },
  {
    key: "flow_state",
    name: "Flow State",
    desc: "Steady rhythm with warm guitar",
    tracks: [
      { file: "/sounds/3.mp3", volume: 0.3 },
      { file: "/sounds/7.mp3", volume: 0.6 },
    ],
  },
  {
    key: "morning_lift",
    name: "Morning Lift",
    desc: "Upbeat energy to start the day",
    tracks: [
      { file: "/sounds/4.mp3", volume: 0.55 },
      { file: "/sounds/2.mp3", volume: 0.5 },
    ],
  },
  {
    key: "warm_winddown",
    name: "Warm Wind-down",
    desc: "Emotive guitar for evening unwind",
    tracks: [
      { file: "/sounds/8.mp3", volume: 0.65 },
      { file: "/sounds/1.mp3", volume: 0.25 },
    ],
  },
  {
    key: "deep_drive",
    name: "Deep Drive",
    desc: "High-energy — our fastest mix",
    tracks: [
      { file: "/sounds/5.mp3", volume: 0.6 },
      { file: "/sounds/14.mp3", volume: 0.4 },
    ],
  },
  {
    key: "vocal_warmth",
    name: "Vocal Warmth",
    desc: "Soft sung harmonies layered with pure tone",
    tracks: [
      { file: "/sounds/10.mp3", volume: 0.4 },
      { file: "/sounds/15.ogg", volume: 0.55 },
    ],
  },
  {
    key: "afternoon_light",
    name: "Afternoon Light",
    desc: "Loose guitar sketch with tape-warm harmony",
    tracks: [
      { file: "/sounds/9.mp3", volume: 0.7 },
      { file: "/sounds/11.mp3", volume: 0.35 },
    ],
  },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [isPremium, setIsPremium] = useState(false);
  const [playing, setPlaying] = useState({});
  const [savedMixes, setSavedMixes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState("login"); // "login", "register", or "verify"
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authCode, setAuthCode] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const audioRefs = useRef({});
  const [playingMix, setPlayingMix] = useState(null);
  const mixAudioRefs = useRef([]);

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      setIsPremium(currentUser?.subscription_status === "premium");
      const mixes = await Mix.filter({ created_by: currentUser.email });
      setSavedMixes(mixes);
    } catch (e) {
      // Not logged in yet — that's fine, app still works in preview mode
      setUser(null);
    }
    setIsLoading(false);
  };

  const toggleSound = (sound) => {
    if (!sound.file) return; // premium sound not yet uploaded — coming soon
    if (sound.premium && !isPremium) return; // gated

    // If not premium, stop all other sounds first (single-sound preview mode)
    if (!isPremium) {
      Object.entries(audioRefs.current).forEach(([key, audio]) => {
        if (key !== sound.key) {
          audio.pause();
          audio.currentTime = 0;
        }
      });
      setPlaying(prev => {
        const next = {};
        next[sound.key] = !prev[sound.key];
        return next;
      });
    } else {
      setPlaying(prev => ({ ...prev, [sound.key]: !prev[sound.key] }));
    }

    if (!audioRefs.current[sound.key]) {
      const audio = new Audio(sound.file);
      audio.loop = true;
      audioRefs.current[sound.key] = audio;
    }
    const audio = audioRefs.current[sound.key];
    const willPlay = !playing[sound.key];

    if (willPlay) {
      audio.play();
      // Free users get a 20-second preview cap
      if (!isPremium) {
        setTimeout(() => {
          audio.pause();
          audio.currentTime = 0;
          setPlaying(prev => ({ ...prev, [sound.key]: false }));
        }, 20000);
      }
    } else {
      audio.pause();
      audio.currentTime = 0;
    }
  };

  const toggleSignatureMix = (mix) => {
    // Stop any single sound preview currently playing
    Object.values(audioRefs.current).forEach(a => { a.pause(); a.currentTime = 0; });
    setPlaying({});

    // If this mix is already playing, stop it
    if (playingMix === mix.key) {
      mixAudioRefs.current.forEach(a => { a.pause(); a.currentTime = 0; });
      mixAudioRefs.current = [];
      setPlayingMix(null);
      return;
    }

    // Stop any other mix currently playing
    mixAudioRefs.current.forEach(a => { a.pause(); a.currentTime = 0; });
    mixAudioRefs.current = [];

    // Free users get a 20-second preview of signature mixes too
    const newAudios = mix.tracks.map(t => {
      const a = new Audio(t.file);
      a.loop = true;
      a.volume = t.volume;
      a.play();
      return a;
    });
    mixAudioRefs.current = newAudios;
    setPlayingMix(mix.key);

    if (!isPremium) {
      setTimeout(() => {
        newAudios.forEach(a => { a.pause(); a.currentTime = 0; });
        setPlayingMix(prev => (prev === mix.key ? null : prev));
      }, 20000);
    }
  };

  const saveMix = async () => {
    if (!isPremium) return;
    const activeSounds = Object.keys(playing).filter(k => playing[k]);
    if (activeSounds.length === 0) return;
    await Mix.create({
      name: `Mix — ${new Date().toLocaleDateString()}`,
      sounds: activeSounds,
    });
    const mixes = await Mix.filter({ created_by: user.email });
    setSavedMixes(mixes);
  };

  const login = () => {
    setAuthMode("login");
    setAuthError("");
    setShowAuthModal(true);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      if (authMode === "register") {
        await base44.auth.register({ email: authEmail, password: authPassword });
        setAuthMode("verify");
        setAuthLoading(false);
        return;
      } else {
        await base44.auth.loginViaEmailPassword(authEmail, authPassword);
        setShowAuthModal(false);
        setAuthEmail("");
        setAuthPassword("");
        await init();
      }
    } catch (err) {
      const msg = err?.message || "Something went wrong. Please try again.";
      if (msg.toLowerCase().includes("verify")) {
        setAuthMode("verify");
        setAuthError("");
      } else {
        setAuthError(msg);
      }
    }
    setAuthLoading(false);
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      await base44.auth.verifyOtp({ email: authEmail, otpCode: authCode });
      await base44.auth.loginViaEmailPassword(authEmail, authPassword);
      setShowAuthModal(false);
      setAuthEmail("");
      setAuthPassword("");
      setAuthCode("");
      setAuthMode("login");
      await init();
    } catch (err) {
      setAuthError(err?.message || "Invalid or expired code. Please try again.");
    }
    setAuthLoading(false);
  };

  const handleResendCode = async () => {
    setAuthError("");
    try {
      await base44.auth.resendOtp(authEmail);
      setAuthError("A new code has been sent.");
    } catch (err) {
      setAuthError(err?.message || "Couldn't resend the code.");
    }
  };

  const logout = async () => {
    await base44.auth.logout();
    setUser(null);
    setIsPremium(false);
    setSavedMixes([]);
  };


  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-400">Loading…</div>;
  }

  return (
    <div className="min-h-screen bg-[#faf6f0] text-[#2b2a28]">
      <header className="max-w-4xl mx-auto px-6 py-8 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-xl" style={{ fontFamily: "Georgia, serif" }}>
          <span className="w-5 h-5 rounded-full border-2 border-[#5c6b52]"></span>
          Harmonic
        </div>
        {user ? (
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <span>{user.email} · {isPremium ? "Premium" : "Free"}</span>
            <button onClick={logout} className="underline hover:text-slate-700">Log out</button>
          </div>
        ) : (
          <Button onClick={login} className="bg-[#5c6b52] hover:bg-[#4a5742]">Log in</Button>
        )}
      </header>

      <section className="max-w-2xl mx-auto px-6 text-center py-8">
        <h1 className="text-4xl font-semibold mb-4" style={{ fontFamily: "Georgia, serif" }}>
          Sound to help you focus, unwind, or drift off.
        </h1>
        <p className="text-slate-500">
          {isPremium
            ? "Mix multiple sounds together and save your favorites."
            : "Tap a sound for a free 20-second preview. Upgrade for full-length, mixable sound."}
        </p>
      </section>

      <section className="max-w-4xl mx-auto px-6 py-4">
        <h2 className="text-lg font-semibold mb-1">Signature Mixes</h2>
        <p className="text-sm text-slate-500 mb-4">Curated combinations, ready in one tap.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SIGNATURE_MIXES.map((mix) => {
            const isPlaying = playingMix === mix.key;
            return (
              <div
                key={mix.key}
                onClick={() => toggleSignatureMix(mix)}
                className={`rounded-2xl border p-5 flex items-center justify-between cursor-pointer transition-all hover:shadow-md ${
                  isPlaying ? "border-[#5c6b52] bg-[#f4f7f1]" : "border-[#ede4d3] bg-white"
                }`}
              >
                <div>
                  <div className="font-semibold text-sm">{mix.name}</div>
                  <div className="text-xs text-slate-500">{mix.desc}</div>
                </div>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isPlaying ? "bg-[#5c6b52] text-white" : "bg-[#ede4d3]"
                }`}>
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </div>
              </div>
            );
          })}
        </div>
        {!isPremium && (
          <div className="text-xs text-slate-400 mt-3">Free preview plays 20 seconds. Upgrade for unlimited length.</div>
        )}
      </section>

      <section className="max-w-4xl mx-auto px-6 grid grid-cols-2 md:grid-cols-3 gap-4 py-6">
        {SOUND_LIBRARY.map((sound) => {
          const locked = sound.premium && !isPremium;
          const comingSoon = !sound.file;
          const isPlaying = playing[sound.key];
          return (
            <div
              key={sound.key}
              onClick={() => !comingSoon && !locked && toggleSound(sound)}
              className={`relative rounded-2xl border p-6 text-center transition-all ${
                comingSoon || locked ? "opacity-50 cursor-default" : "cursor-pointer hover:shadow-md"
              } ${isPlaying ? "border-[#5c6b52] bg-[#f4f7f1]" : "border-[#ede4d3] bg-white"}`}
            >
              {locked && (
                <div className="absolute top-3 right-3 text-[#b86f52]">
                  <Lock className="w-4 h-4" />
                </div>
              )}
              <div className={`w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center ${
                isPlaying ? "bg-[#5c6b52] text-white" : "bg-[#ede4d3]"
              }`}>
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </div>
              <div className="font-semibold text-sm mb-1">{sound.name}</div>
              <div className="text-xs text-slate-500">{sound.desc}</div>
              <div className="text-xs mt-2 font-mono text-slate-400">
                {comingSoon ? "Coming soon" : locked ? "Premium" : isPlaying ? "Playing…" : "Tap to preview"}
              </div>
            </div>
          );
        })}
      </section>

      {isPremium && (
        <section className="max-w-2xl mx-auto px-6 py-4 text-center">
          <Button onClick={saveMix} className="bg-[#5c6b52] hover:bg-[#4a5742]">
            <Heart className="w-4 h-4 mr-2" /> Save this mix
          </Button>
        </section>
      )}

      {savedMixes.length > 0 && (
        <section className="max-w-2xl mx-auto px-6 py-8">
          <h2 className="text-lg font-semibold mb-4">My Mixes</h2>
          <div className="space-y-2">
            {savedMixes.map((mix) => (
              <div key={mix.id} className="p-4 bg-white rounded-xl border border-[#ede4d3] text-sm">
                {mix.name} — {mix.sounds?.join(", ")}
              </div>
            ))}
          </div>
        </section>
      )}

      {!isPremium && (
        <section className="max-w-2xl mx-auto px-6 py-12 text-center border-t border-[#ede4d3]">
          <h2 className="text-2xl font-semibold mb-2" style={{ fontFamily: "Georgia, serif" }}>
            Premium — $9 AUD/month
          </h2>
          <p className="text-slate-500 mb-4">Full-length playback, mix multiple sounds, save favorites.</p>
          <Button className="bg-[#5c6b52] hover:bg-[#4a5742]">Upgrade to Premium</Button>
        </section>
      )}

      <footer className="max-w-4xl mx-auto px-6 py-8 text-center text-xs text-slate-400 border-t border-[#ede4d3]">
        Harmonic is an ambient sound and focus tool. It is not a medical device and does not diagnose, treat, or cure any condition.
      </footer>

      {showAuthModal && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50"
          onClick={() => setShowAuthModal(false)}
        >
          <div
            className="bg-white rounded-2xl p-8 max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-semibold mb-1" style={{ fontFamily: "Georgia, serif" }}>
              {authMode === "register" ? "Create your account" : authMode === "verify" ? "Check your email" : "Log in"}
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              {authMode === "register"
                ? "Save mixes and unlock Premium."
                : authMode === "verify"
                ? `We sent a code to ${authEmail}.`
                : "Welcome back."}
            </p>
            {authMode === "verify" ? (
              <form onSubmit={handleVerifySubmit} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Verification code"
                  value={authCode}
                  onChange={(e) => setAuthCode(e.target.value)}
                  className="w-full border border-[#ede4d3] rounded-lg px-3 py-2 text-sm"
                />
                {authError && <div className="text-xs text-slate-500">{authError}</div>}
                <Button type="submit" disabled={authLoading} className="w-full bg-[#5c6b52] hover:bg-[#4a5742]">
                  {authLoading ? "Verifying…" : "Verify & continue"}
                </Button>
                <button
                  type="button"
                  onClick={handleResendCode}
                  className="text-xs text-slate-400 hover:text-slate-600 underline block mx-auto"
                >
                  Resend code
                </button>
              </form>
            ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              <input
                type="email"
                required
                placeholder="Email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full border border-[#ede4d3] rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="w-full border border-[#ede4d3] rounded-lg px-3 py-2 text-sm"
              />
              {authError && <div className="text-xs text-red-500">{authError}</div>}
              <Button type="submit" disabled={authLoading} className="w-full bg-[#5c6b52] hover:bg-[#4a5742]">
                {authLoading ? "Please wait…" : authMode === "register" ? "Create account" : "Log in"}
              </Button>
            </form>
            )}
            {authMode !== "verify" && (
            <button
              onClick={() => setAuthMode(authMode === "register" ? "login" : "register")}
              className="text-xs text-slate-400 hover:text-slate-600 mt-4 underline block mx-auto"
            >
              {authMode === "register" ? "Already have an account? Log in" : "New here? Create an account"}
            </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
