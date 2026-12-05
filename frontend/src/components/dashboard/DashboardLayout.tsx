import { useState } from "react";

import Bubble from "../Bubble";
import DashboardNavigation from "./DashboardNavigation";
import type { DashboardSection } from "./DashboardNavigation";
import ChatbotButton from "./ChatbotButton";

import { AnimatePresence, motion } from "framer-motion";
import TaskPanel from "../tasks/TaskPanel";
import FileExplorer from "../files/FileExplorer";

import ProfilePanel from "../profile/ProfilePanel";
function DashboardLayout() {
  const [activeSection, setActiveSection] = useState<DashboardSection>(null);

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#030513] px-5 py-10">
      {/* Existing animated galaxy background */}
      <Bubble />

      {/* Main dashboard content */}
      <div className="relative z-10 flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center">
        <DashboardNavigation
          activeSection={activeSection}
          onSelect={setActiveSection}
        />

        {/* Temporary section placeholder */}
        <AnimatePresence mode="wait">
          {activeSection === "tasks" && (
            <TaskPanel onClose={() => setActiveSection(null)} />
          )}

          {activeSection === "files" && (
            <motion.div
              key="files"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 overflow-y-auto bg-[#030513]/95 px-5 py-8 backdrop-blur-xl"
            >
              <div className="mx-auto w-full max-w-6xl rounded-2xl border border-indigo-300/15 bg-[#090b24]/90 p-5 shadow-2xl shadow-indigo-950/20 sm:p-7">
                <FileExplorer onClose={() => setActiveSection(null)} />
              </div>
            </motion.div>
          )}
          {activeSection === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              transition={{ duration: 0.2 }}
              className="mt-8 w-full max-w-xl rounded-2xl border border-indigo-300/15 bg-[#090b24]/80 px-6 py-5 text-center shadow-2xl shadow-indigo-950/20 backdrop-blur-xl"
            >
              <h2 className="text-lg font-semibold text-white">Profile</h2>

              <p className="mt-2 text-sm text-indigo-200/50">
                This section will be implemented in the next development stage.
              </p>
            </motion.div>
          )}
          {activeSection === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 overflow-y-auto bg-[#030513]/95 px-5 py-8 backdrop-blur-xl"
            >
              <div className="mx-auto w-full max-w-4xl rounded-2xl border border-indigo-300/15 bg-[#090b24]/90 p-5 shadow-2xl shadow-indigo-950/20 sm:p-7">
                <ProfilePanel onClose={() => setActiveSection(null)} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Always-accessible chatbot launcher */}
      <ChatbotButton />
    </main>
  );
}

export default DashboardLayout;
