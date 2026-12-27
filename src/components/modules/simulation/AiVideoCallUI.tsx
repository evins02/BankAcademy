"use client";

import { useLanguage } from "@/context/LanguageContext";
import { SWISS_LOCALES } from "@/lib/i18n";
import { getSpeechRecognition, type BrowserSpeechRecognition } from "@/lib/speech-recognition";

import { useState, useRef, useEffect } from "react";
import { Phone, Mic, MicOff, Video, ArrowUp, AlertCircle, Lightbulb, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Mood, ConversationMessage } from "./sim-types";

const MOOD_CONFIG: Record<Mood, { icon: string; label: string; color: string }> = {
  positive: { icon: "😊", label: "Entspannt", color: "text-green-400" },
  neutral: { icon: "😐", label: "Neutral", color: "text-yellow-400" },
  negative: { icon: "😤", label: "Skeptisch", color: "text-red-400" },
};

interface AiVideoCallUIProps {
  messages: ConversationMessage[];
  customerOnly?: boolean;
  customerName?: string;
  thomasSpeech: string;
  mood: Mood;
  moodReason: string;
  liveScore: number | null;
  isLoading: boolean;
  error: string | null;
  currentHint: string | null;
  showHints: boolean;
  onToggleHints: () => void;
  onSend: (text: string) => void;
  onEndCall: () => void;
}

function scoreColor(s: number) {
  if (s >= 70) return "text-green-400";
  if (s >= 50) return "text-yellow-400";
  return "text-red-400";
}

function scoreBorder(s: number) {
  if (s >= 70) return "border-green-500/40";
  if (s >= 50) return "border-yellow-500/40";
  return "border-red-500/40";
}

export function AiVideoCallUI({
  messages,
  customerOnly = false,
  customerName,
  thomasSpeech,
  mood,
  moodReason,
  liveScore,
  isLoading,
  error,
  currentHint,
  showHints,
  onToggleHints,
  onSend,
  onEndCall,
}: AiVideoCallUIProps) {
  const { lang, t } = useLanguage();
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [micPermission, setMicPermission] = useState<PermissionState | null>(null);
  const [ttsEnabled, setTtsEnabled] = useState(true);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const historyRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const pendingTranscriptRef = useRef<string>("");
  const moodConfig = MOOD_CONFIG[mood];

  useEffect(() => {
    if (typeof window === "undefined") return;
    setSpeechSupported(
      Boolean(getSpeechRecognition())
    );
    navigator.permissions?.query({ name: "microphone" as PermissionName }).then((status) => {
      setMicPermission(status.state);
      status.onchange = () => setMicPermission(status.state);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    };
  }, []);

  // TTS: speak Thomas's latest message via Web Speech API
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    if (isLoading) { window.speechSynthesis.cancel(); return; }
    if (!ttsEnabled || !thomasSpeech) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(thomasSpeech);
    utterance.lang = SWISS_LOCALES[customerOnly ? "de" : lang];
    utterance.rate = 0.95;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  }, [thomasSpeech, ttsEnabled, isLoading, lang, customerOnly]);

  useEffect(() => {
    if (historyRef.current) {
      historyRef.current.scrollTop = historyRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  useEffect(() => {
    if (!isLoading) textareaRef.current?.focus();
  }, [isLoading]);

  async function toggleListening() {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    setSpeechError(null);

    const SpeechRec = getSpeechRecognition();
    if (!SpeechRec) {
      setSpeechError(t.speechRecognition.unsupported);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      setSpeechError(t.speechRecognition.denied);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = customerOnly || lang === "de" ? "de-DE" : SWISS_LOCALES[lang];
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      const capped = text.slice(0, 500);
      setInput(capped);
      pendingTranscriptRef.current = capped;
    };

    recognition.onend = () => {
      setIsListening(false);
      pendingTranscriptRef.current = "";
      // Text bleibt im Eingabefeld – User sendet manuell per Enter oder Button
    };

    recognition.onerror = (event) => {
      console.error("Sprachfehler:", event.error);
      const msgs: Record<string, string> = {
        "not-allowed": t.speechRecognition.denied,
        "no-speech": t.speechRecognition.noSpeech,
        "network": t.speechRecognition.network,
        "audio-capture": t.speechRecognition.noMicrophone,
      };
      setSpeechError(msgs[event.error] ?? `${t.speechRecognition.error}: ${event.error}`);
      setIsListening(false);
      pendingTranscriptRef.current = "";
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
    } catch (e) {
      setSpeechError(`${t.speechRecognition.startFailed}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  function handleSend() {
    const text = input.trim();
    if (!text) {
      setInputError(true);
      setTimeout(() => setInputError(false), 700);
      return;
    }
    setInput("");
    onSend(text);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const exchangeCount = messages.filter((m) => m.role === "thomas" && m.score !== undefined).length;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
      {/* ── Left: conversation history ── */}
      <div className="flex max-h-[26%] min-h-0 shrink-0 flex-col border-r lg:max-h-none lg:w-60 xl:w-64 border-white/10 bg-[#111111]">
        <div className="border-b border-white/10 px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
            {t.simulation.transcript}
          </p>
        </div>
        <div ref={historyRef} className="flex-1 space-y-2 overflow-y-auto p-3">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn("flex", msg.role === "student" ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[88%] rounded-xl px-3 py-2 text-xs",
                  msg.role === "student"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-700 text-gray-100"
                )}
              >
                {msg.role === "thomas" && (
                  <p className="mb-0.5 text-[9px] font-semibold text-gray-400">{customerName ?? (customerOnly ? t.simulation.customer : "Thomas")}</p>
                )}
                <p className="leading-relaxed">{msg.content}</p>
                {msg.score !== undefined && (
                  <p className={cn("mt-1 text-[9px] font-bold", scoreColor(msg.score))}>
                    {msg.score}%
                  </p>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-xl bg-gray-700 px-3 py-2 text-xs text-gray-400">
                <span>{t.videoCall.typing}</span>
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="inline-block h-1 w-1 animate-bounce rounded-full bg-gray-400"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Right: video area with background ── */}
      <div
        className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto text-white"
        style={{
          backgroundImage: "url('https://raw.githubusercontent.com/evins02/BankAcademy/main/public/bankacademy_kyc_final.svg')",
          backgroundSize: "cover",
          backgroundPosition: "center top",
        }}
      >
        {/* Mood indicator – top left */}
        {!customerOnly && <div className="absolute left-4 top-4 z-10 flex max-w-[200px] flex-col gap-0.5 rounded-xl bg-white/10 px-3 py-2 backdrop-blur-sm">
          <div className="flex items-center gap-1.5">
            <span className="text-base leading-none">{moodConfig.icon}</span>
            <span className={cn("text-xs font-semibold", moodConfig.color)}>
              {moodConfig.label}
            </span>
          </div>
          {moodReason && (
            <p className="text-[10px] leading-tight text-gray-400">{moodReason}</p>
          )}
        </div>}

        {/* Live score – top right */}
        {!customerOnly && liveScore !== null && (
          <div
            className={cn(
              "absolute right-4 top-4 z-10 flex flex-col items-center rounded-xl border bg-black/40 px-3 py-2 backdrop-blur-sm",
              scoreBorder(liveScore)
            )}
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
              {t.simulation.score}
            </p>
            <p className={cn("text-xl font-bold tabular-nums", scoreColor(liveScore))}>
              {liveScore}%
            </p>
            <p className="text-[9px] text-gray-500">{exchangeCount} {exchangeCount === 1 ? t.videoCall.exchange : t.videoCall.exchanges}</p>
          </div>
        )}

        {/* Speech bubble – absolutely positioned above customer's head */}
        <div
          className="relative z-10 mx-auto mb-auto mt-20 w-full max-w-sm px-4 pb-5"
        >
          <div
            className={cn(
              "relative rounded-2xl bg-white px-5 py-4 text-gray-900 shadow-lg",
              isLoading && "animate-pulse"
            )}
          >
            {isLoading ? (
              <div className="flex items-center gap-2 text-gray-500">
                <span className="text-sm">{t.videoCall.customerTyping}</span>
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm leading-relaxed">{thomasSpeech}</p>
            )}
            {/* Arrow pointing DOWN toward the customer */}
            <span
              className="absolute -bottom-3 left-1/2 -translate-x-1/2"
              style={{
                width: 0,
                height: 0,
                borderLeft: "10px solid transparent",
                borderRight: "10px solid transparent",
                borderTop: "12px solid white",
                filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.15))",
              }}
            />
          </div>
        </div>

        {/* Input area – above control bar */}
        <div className="relative z-10 space-y-2 bg-black/50 px-3 py-2 sm:px-4 lg:pr-24">
          {/* Hints toggle + banner */}
          {!customerOnly && <div className="flex items-start justify-between gap-3">
            {showHints && currentHint ? (
              <div className="flex flex-1 items-start gap-2 rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-3 py-2">
                <span className="shrink-0 text-sm">💡</span>
                <p className="text-xs leading-relaxed text-yellow-200">{currentHint}</p>
              </div>
            ) : (
              <div />
            )}
            <button
              onClick={onToggleHints}
              className="flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-2.5 py-1.5 text-[11px] text-gray-300 transition-colors hover:bg-white/20"
            >
              <Lightbulb size={11} />
              {showHints ? t.videoCall.hintsOn : t.videoCall.hintsOff}
            </button>
          </div>}

          {/* Speech error */}
          {speechError && (
            <div className="flex items-center gap-2 rounded-xl bg-orange-600/90 px-4 py-2 text-xs text-white shadow-lg">
              <AlertCircle size={12} className="shrink-0" />
              {speechError}
              <button className="ml-auto underline" onClick={() => setSpeechError(null)}>✕</button>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-600/90 px-4 py-2 text-xs text-white shadow-lg">
              <AlertCircle size={12} className="shrink-0" />
              {error}
            </div>
          )}

          {/* Textarea + send */}
          <div className="flex items-end gap-2">
            <div className="relative flex-1">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, 500))}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                rows={3}
                placeholder={t.videoCall.inputPlaceholder}
                className={cn(
                  "w-full resize-none rounded-xl bg-white/95 px-4 py-3 pb-6 text-sm text-gray-900 placeholder-gray-400 shadow-lg outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-60",
                  inputError && "ring-2 ring-red-500"
                )}
              />
              <p className="absolute bottom-2 right-3 text-[10px] text-gray-400">
                {input.length}/500
              </p>
            </div>
            <button
              onClick={handleSend}
              disabled={isLoading}
              aria-label={t.videoCall.send}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-500 text-white shadow-lg transition-all hover:bg-green-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowUp size={20} />
            </button>
          </div>

          <p className="text-center text-[11px] text-gray-600">
            {t.videoCall.inputTip}
          </p>
        </div>

        {/* Self-view */}
        <div className="absolute bottom-20 right-4 z-10 hidden lg:block">
          <div className="flex h-20 w-16 flex-col items-center justify-center gap-1 rounded-xl bg-gray-800 shadow-lg ring-2 ring-white/10">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
              ML
            </div>
            <p className="text-[9px] text-gray-400">{t.videoCall.learner}</p>
          </div>
        </div>

        {/* Control bar */}
        <div className="relative z-10 flex shrink-0 items-center justify-center gap-4 sm:gap-5 border-t border-white/10 bg-[#111111]/95 px-6 py-3 backdrop-blur-sm">
          {/* Mic button */}
          <div className="flex flex-col items-center gap-0.5">
            <button
              onClick={toggleListening}
              disabled={isLoading || !speechSupported}
              aria-label={isListening ? t.speechRecognition.stopRecording : t.speechRecognition.startRecording}
              className={cn(
                "relative flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors",
                isListening
                  ? "bg-red-600 hover:bg-red-700"
                  : micPermission === "denied"
                  ? "bg-gray-700 cursor-not-allowed"
                  : "bg-white/10 hover:bg-white/20"
              )}
            >
              {isListening && (
                <span className="absolute inset-0 rounded-full animate-ping bg-red-500/50" />
              )}
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
            {micPermission === "denied" && (
              <span className="text-[8px] text-red-400">{t.videoCall.micBlocked}</span>
            )}
            {micPermission === "granted" && !isListening && (
              <span className="text-[8px] text-green-400">{t.videoCall.micReady}</span>
            )}
            {isListening && (
              <span className="text-[8px] text-red-300 animate-pulse">{t.videoCall.recording}</span>
            )}
          </div>

          {/* TTS toggle */}
          <button
            onClick={() => {
              if (ttsEnabled && typeof window !== "undefined") window.speechSynthesis?.cancel();
              setTtsEnabled((v) => !v);
            }}
            aria-label={ttsEnabled ? t.videoCall.voiceOff : t.videoCall.voiceOn}
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors",
              ttsEnabled ? "bg-blue-600 hover:bg-blue-700" : "bg-white/10 hover:bg-white/20"
            )}
          >
            {ttsEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <button
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            aria-label={t.videoCall.camera}
          >
            <Video size={18} />
          </button>
          <button
            onClick={onEndCall}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-red-600 text-white transition-colors hover:bg-red-700"
            aria-label={t.videoCall.endCall}
          >
            <Phone size={18} className="rotate-[135deg]" />
          </button>
        </div>
      </div>
    </div>
  );
}
