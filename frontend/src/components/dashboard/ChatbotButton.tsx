import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, X } from "lucide-react";

import FaZa from "../../assets/FaZa.png";

function ChatbotButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Chatbot placeholder */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-28 right-6 z-50 w-[calc(100vw-3rem)] max-w-sm overflow-hidden rounded-2xl border border-indigo-300/20 bg-[#090b24]/95 shadow-[0_0_50px_rgba(99,102,241,0.2)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-indigo-300/10 bg-purple-500/10 px-5 py-4">
              <div className="flex items-center gap-3">
                <img
                  src={FaZa}
                  alt="FaZa"
                  className="h-9 w-9 rounded-full object-contain"
                />

                <div>
                  <h3 className="text-sm font-semibold text-white">
                    BluePen Assistant
                  </h3>

                  <p className="text-xs text-indigo-200/50">
                    Your personal AI companion
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chatbot"
                className="rounded-lg p-2 text-indigo-200/60 transition hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex min-h-48 flex-col items-center justify-center px-6 py-8 text-center">
              <MessageCircle className="mb-3 h-8 w-8 text-purple-300" />

              <p className="text-sm font-medium text-indigo-100">
                Your assistant is getting ready!
              </p>

              <p className="mt-2 text-xs leading-5 text-indigo-200/50">
                Soon, you will be able to chat with your BluePen AI assistant
                right here.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating launcher */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        aria-label={isOpen ? "Close assistant" : "Open assistant"}
        className="fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full border border-purple-300/30 bg-[#090b24]/90 p-2 shadow-[0_0_30px_rgba(139,92,246,0.3)] backdrop-blur-xl transition hover:shadow-[0_0_45px_rgba(139,92,246,0.5)]"
      >
        <img
          src={FaZa}
          alt="Open BluePen Assistant"
          className="h-full w-full rounded-full object-contain"
        />

        <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-[#030513] bg-green-400" />
      </motion.button>
    </>
  );
}

export default ChatbotButton;
