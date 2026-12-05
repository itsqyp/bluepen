import { CheckSquare, FolderOpen, UserRound } from "lucide-react";

import DashboardButton from "./DashboardButton";
import DashboardLogo from "./DashboardLogo";
import DashboardLogoutButton from "./DashboardLogoutButton";

export type DashboardSection = "tasks" | "files" | "profile" | null;

interface DashboardNavigationProps {
  activeSection: DashboardSection;
  onSelect: (section: DashboardSection) => void;
}

function DashboardNavigation({
  activeSection,
  onSelect,
}: DashboardNavigationProps) {
  return (
    <div className="relative flex w-full max-w-5xl flex-col items-center justify-center">
      {/* Desktop navigation */}
      <div className="relative hidden min-h-[640px] w-full items-center justify-center md:flex">
        {/* Tasks - Top */}
        <div className="absolute left-1/2 top-5 -translate-x-1/2">
          <DashboardButton
            label="Tasks"
            icon={CheckSquare}
            isActive={activeSection === "tasks"}
            onClick={() => onSelect("tasks")}
          />
        </div>

        {/* Files - Left */}
        <div className="absolute left-[5%] top-1/2 -translate-y-1/2 lg:left-[10%]">
          <DashboardButton
            label="Files"
            icon={FolderOpen}
            isActive={activeSection === "files"}
            onClick={() => onSelect("files")}
          />
        </div>

        {/* Central logo */}
        <DashboardLogo />

        {/* Logout - Below logo */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2">
          <DashboardLogoutButton />
        </div>

        {/* Profile - Right */}
        <div className="absolute right-[5%] top-1/2 -translate-y-1/2 lg:right-[10%]">
          <DashboardButton
            label="Profile"
            icon={UserRound}
            isActive={activeSection === "profile"}
            onClick={() => onSelect("profile")}
          />
        </div>
      </div>

      {/* Mobile navigation */}
      <div className="flex flex-col items-center gap-6 md:hidden">
        <DashboardLogo />

        <DashboardLogoutButton />

        <div className="flex flex-wrap justify-center gap-3">
          <DashboardButton
            label="Tasks"
            icon={CheckSquare}
            isActive={activeSection === "tasks"}
            onClick={() => onSelect("tasks")}
          />

          <DashboardButton
            label="Files"
            icon={FolderOpen}
            isActive={activeSection === "files"}
            onClick={() => onSelect("files")}
          />

          <DashboardButton
            label="Profile"
            icon={UserRound}
            isActive={activeSection === "profile"}
            onClick={() => onSelect("profile")}
          />
        </div>
      </div>
    </div>
  );
}

export default DashboardNavigation;
