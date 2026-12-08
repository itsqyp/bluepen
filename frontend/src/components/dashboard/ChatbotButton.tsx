import { useCallback, useEffect, useRef, useState } from "react";

import type { FormEvent } from "react";

import { AnimatePresence, motion } from "framer-motion";

import {
  X,
  Send,
  LoaderCircle,
  Volume2,
  VolumeX,
  RefreshCw,
  Lightbulb,
  Sun,
  AlertCircle,
} from "lucide-react";

import FaZa from "../../assets/FaZaS.png";

import {
  sendChatMessage,
  getDailyBriefing,
  refreshDailyBriefing,
  getTaskSuggestions,
} from "../../services/assistantService";

import type { ChatMessage } from "../../types/assistant";

function ChatbotButton() {
  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");

  const [isSending, setIsSending] = useState(false);
  const [isLoadingBriefing, setIsLoadingBriefing] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  const [briefing, setBriefing] = useState<string | null>(null);
  const [briefingCached, setBriefingCached] = useState(false);
  const [suggestions, setSuggestions] = useState<string | null>(null);

  const [isSpeakingEnabled, setIsSpeakingEnabled] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherContainerRef = useRef<HTMLDivElement>(null);

  const draggedRef = useRef(false);

  // Scroll to the latest message.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Clean up speech when the component unmounts.
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Speak assistant responses using Microsoft Jenny's natural voice.
  const speakMessage = (text: string) => {
    if (!isSpeakingEnabled || !("speechSynthesis" in window)) return;

    const speech = window.speechSynthesis;

    // Stop any previous speech.
    speech.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    // Select Microsoft Jenny (Natural).
    const jennyVoice = speech
      .getVoices()
      .find(
        (voice) =>
          voice.name.startsWith("Microsoft Jenny Online (Natural)") &&
          voice.lang === "en-US",
      );

    if (jennyVoice) {
      utterance.voice = jennyVoice;
    }

    // FaZa's voice settings.
    utterance.lang = "en-US";
    utterance.pitch = 1.05;
    utterance.rate = 1.0;
    utterance.volume = 1.0;

    speech.speak(utterance);
  };

  // Fetch daily briefing.
  const loadBriefing = useCallback(async (forceRefresh = false) => {
    setError(null);
    setIsLoadingBriefing(true);

    try {
      const result = forceRefresh
        ? await refreshDailyBriefing()
        : await getDailyBriefing();

      setBriefing(result.briefing);
      setBriefingCached(result.cached);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your daily briefing.",
      );
    } finally {
      setIsLoadingBriefing(false);
    }
  }, []);

  // Fetch task suggestions.
  const loadSuggestions = async () => {
    setError(null);
    setIsLoadingSuggestions(true);

    try {
      const result = await getTaskSuggestions();

      setSuggestions(result.suggestions);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate task suggestions.",
      );
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  // Send a chat message.
  const handleSendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const message = input.trim();

    if (!message || isSending) return;

    if (message.length > 4000) {
      setError("Messages cannot exceed 4000 characters.");
      return;
    }

    setError(null);
    setInput("");

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
      createdAt: new Date(),
    };

    setMessages((previous) => [...previous, userMessage]);

    try {
      setIsSending(true);

      const result = await sendChatMessage({ message });

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: result.response,
        createdAt: new Date(),
      };

      setMessages((previous) => [...previous, assistantMessage]);

      speakMessage(result.response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "FaZa couldn't respond. Please try again.",
      );
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  const toggleSpeech = () => {
    setIsSpeakingEnabled((previous) => {
      if (previous) {
        window.speechSynthesis?.cancel();
      }

      return !previous;
    });
  };

  const handleLauncherClick = () => {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }

    const shouldOpen = !isOpen;

    setIsOpen(shouldOpen);

    // Load the daily briefing when the chatbot first opens.
    if (shouldOpen && briefing === null && !isLoadingBriefing) {
      void loadBriefing();
    }
  };

  return (
    <>
      {/* Floating chatbot window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-28 right-6 z-50 flex max-h-[min(650px,calc(100dvh-9rem))] w-[calc(100vw-3rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-indigo-300/20 bg-[#090b24]/95 shadow-[0_0_50px_rgba(99,102,241,0.2)] backdrop-blur-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-indigo-300/10 bg-purple-500/10 px-4 py-3">
              <div className="flex items-center gap-3">
                <img
                  src={FaZa}
                  alt="FaZa"
                  className="h-10 w-10 rounded-full object-contain"
                />

                <div>
                  <h3 className="text-sm font-semibold text-white">FaZa</h3>

                  <p className="text-xs text-indigo-200/50">
                    Your BluePen Cat Assistant
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={toggleSpeech}
                  title={isSpeakingEnabled ? "Disable voice" : "Enable voice"}
                  className="rounded-lg p-2 text-indigo-200/60 transition hover:bg-white/10 hover:text-white"
                >
                  {isSpeakingEnabled ? (
                    <Volume2 size={18} />
                  ) : (
                    <VolumeX size={18} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chatbot"
                  className="rounded-lg p-2 text-indigo-200/60 transition hover:bg-white/10 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Quick actions */}
            <div className="flex gap-2 overflow-x-auto border-b border-indigo-300/10 p-3">
              <button
                type="button"
                onClick={() => void loadBriefing(true)}
                disabled={isLoadingBriefing}
                className="flex shrink-0 items-center gap-2 rounded-lg border border-indigo-300/15 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-100 transition hover:bg-indigo-500/20 disabled:opacity-50"
              >
                {isLoadingBriefing ? (
                  <LoaderCircle size={14} className="animate-spin" />
                ) : (
                  <Sun size={14} />
                )}
                Daily Briefing
              </button>

              <button
                type="button"
                onClick={() => void loadSuggestions()}
                disabled={isLoadingSuggestions}
                className="flex shrink-0 items-center gap-2 rounded-lg border border-indigo-300/15 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-100 transition hover:bg-indigo-500/20 disabled:opacity-50"
              >
                {isLoadingSuggestions ? (
                  <LoaderCircle size={14} className="animate-spin" />
                ) : (
                  <Lightbulb size={14} />
                )}
                Task Suggestions
              </button>
            </div>

            {/* Conversation area */}
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
              {/* Welcome message */}
              {messages.length === 0 && (
                <div className="flex flex-col items-center py-5 text-center">
                  <img
                    src={FaZa}
                    alt="FaZa"
                    className="mb-3 h-20 w-20 object-contain"
                  />

                  <h4 className="text-sm font-semibold text-white">
                    Hey there! I'm FaZa!
                  </h4>

                  <p className="mt-2 max-w-xs text-xs leading-5 text-indigo-200/50">
                    I'm your BluePen companion. I can help you understand your
                    tasks, organize your day, and find ways to work smarter!
                  </p>
                </div>
              )}

              {/* Daily briefing */}
              {briefing && (
                <div className="rounded-xl border border-purple-300/15 bg-purple-500/10 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-semibold text-purple-200">
                      <Sun size={15} />
                      Daily Briefing
                    </div>

                    <span className="text-[10px] text-purple-200/40">
                      {briefingCached ? "Cached" : "Updated"}
                    </span>
                  </div>

                  <p className="whitespace-pre-wrap text-sm leading-6 text-indigo-100/80">
                    {briefing}
                  </p>

                  <button
                    type="button"
                    onClick={() => void loadBriefing(true)}
                    disabled={isLoadingBriefing}
                    className="mt-3 flex items-center gap-2 text-xs text-purple-200/60 transition hover:text-purple-200 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={13}
                      className={isLoadingBriefing ? "animate-spin" : ""}
                    />
                    Refresh briefing
                  </button>
                </div>
              )}

              {/* Task suggestions */}
              {suggestions && (
                <div className="rounded-xl border border-amber-300/15 bg-amber-500/10 p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-amber-200">
                    <Lightbulb size={15} />
                    Task Suggestions
                  </div>

                  <p className="whitespace-pre-wrap text-sm leading-6 text-indigo-100/80">
                    {suggestions}
                  </p>
                </div>
              )}

              {/* Chat messages */}
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <img
                      src={FaZa}
                      alt="FaZa"
                      className="mr-2 h-8 w-8 shrink-0 rounded-full object-contain"
                    />
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "rounded-br-sm bg-indigo-500 text-white"
                        : "rounded-bl-sm border border-indigo-300/10 bg-indigo-500/10 text-indigo-100/80"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">
                      {message.content}
                    </p>
                  </div>
                </div>
              ))}

              {/* Loading indicator */}
              {isSending && (
                <div className="flex items-center gap-2 text-xs text-indigo-200/50">
                  <img
                    src={FaZa}
                    alt="FaZa"
                    className="h-8 w-8 object-contain"
                  />

                  <div className="flex items-center gap-2 rounded-xl border border-indigo-300/10 bg-indigo-500/10 px-4 py-3">
                    <LoaderCircle size={15} className="animate-spin" />
                    FaZa is thinking...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Error message */}
            {error && (
              <div className="mx-3 mb-2 flex items-start gap-2 rounded-lg border border-red-400/20 bg-red-500/10 p-3 text-xs text-red-200">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>

                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="ml-auto"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {/* Message input */}
            <form
              onSubmit={handleSendMessage}
              className="flex items-end gap-2 border-t border-indigo-300/10 bg-[#07091d]/80 p-3"
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();

                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                maxLength={4000}
                rows={1}
                placeholder="Talk to FaZa..."
                disabled={isSending}
                className="max-h-28 min-h-11 flex-1 resize-y rounded-xl border border-indigo-300/15 bg-indigo-950/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-indigo-200/30 focus:border-indigo-400/50 disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={!input.trim() || isSending}
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500 text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send size={18} />
              </button>
            </form>

            <div className="border-t border-indigo-300/10 px-3 py-2 text-center text-[10px] text-indigo-200/30">
              FaZa can make mistakes. Always review important decisions.
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-screen drag boundary */}
      <div
        ref={launcherContainerRef}
        className="pointer-events-none fixed inset-0 z-[60]"
      >
        {/* Draggable floating launcher */}
        <motion.button
          type="button"
          drag
          dragConstraints={launcherContainerRef}
          dragElastic={0.05}
          dragMomentum={false}
          onDragStart={() => {
            draggedRef.current = true;
          }}
          onDragEnd={() => {
            // Prevent the drag release from opening or closing the chatbot.
            window.setTimeout(() => {
              draggedRef.current = false;
            }, 100);
          }}
          onClick={handleLauncherClick}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          aria-label={isOpen ? "Close assistant" : "Open assistant"}
          className="pointer-events-auto absolute bottom-6 right-6 flex h-16 w-16 touch-none cursor-grab items-center justify-center rounded-full border border-purple-300/30 bg-[#090b24]/90 p-2 shadow-[0_0_30px_rgba(139,92,246,0.3)] backdrop-blur-xl transition hover:shadow-[0_0_45px_rgba(139,92,246,0.5)] active:cursor-grabbing"
        >
          <img
            src={FaZa}
            alt="Open BluePen Assistant"
            draggable={false}
            className="h-full w-full rounded-full object-contain"
          />

          <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-[#030513] bg-green-400" />
        </motion.button>
      </div>
    </>
  );
}

export default ChatbotButton;
