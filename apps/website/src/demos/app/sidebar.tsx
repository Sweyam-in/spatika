import { useState } from "react";
import { BookOpen, CalendarDays, Home, Inbox, KeyRound, LayoutGrid, Megaphone, Settings, Sparkles, Users } from "lucide-react";
import {
  AppShell,
  Button,
  NavItem,
  NavSection,
  PageSection,
  Sidebar,
  SidebarCard,
  SidebarSearch,
  SidebarTabs,
  TopBar,
  UserMenu,
} from "@spatika/react";

export default function Demo() {
  const [tab, setTab] = useState("home");
  const [page, setPage] = useState("home");
  const [promo, setPromo] = useState(true);

  return (
    <div className="sidebar-demo-frame">
      <AppShell
        layout="floating"
        sidebar={
          <Sidebar
            toggle
            tabs={
              <SidebarTabs
                value={tab}
                onValueChange={setTab}
                items={[
                  { value: "home", label: "Home", icon: <Home /> },
                  { value: "inbox", label: "Inbox", icon: <Inbox /> },
                  { value: "team", label: "Team", icon: <Users /> },
                ]}
              />
            }
            header={<UserMenu name="Mira Kapoor" email="mira@northwind.io" />}
            search={<SidebarSearch hotkey={false} onOpen={() => undefined} />}
            footer={
              promo ? (
                <SidebarCard
                  icon={<Sparkles className="size-5" />}
                  title="Try the new planner"
                  description="Drag work across weeks and see capacity live."
                  action={<Button size="sm">Open planner</Button>}
                  onDismiss={() => setPromo(false)}
                />
              ) : undefined
            }
          >
            <NavSection>
              <NavItem icon={<Home />} label="Home" meta="152" active={page === "home"} onClick={() => setPage("home")} />
              <NavItem icon={<LayoutGrid />} label="Project board" active={page === "board"} onClick={() => setPage("board")} />
              <NavItem icon={<Megaphone />} label="Marketing" active={page === "marketing"} onClick={() => setPage("marketing")} />
              <NavItem icon={<CalendarDays />} label="Calendar" active={page === "calendar"} onClick={() => setPage("calendar")} />
            </NavSection>
            <NavSection title="Workspace" collapsible tree>
              <NavItem icon={<BookOpen />} label="Docs" active={page === "docs"} onClick={() => setPage("docs")} />
              <NavItem icon={<KeyRound />} label="API keys" meta="New" active={page === "keys"} onClick={() => setPage("keys")} />
              <NavItem icon={<Settings />} label="Settings" active={page === "settings"} onClick={() => setPage("settings")} />
            </NavSection>
          </Sidebar>
        }
        topbar={<TopBar title="Home" />}
      >
        <div className="p-6">
          <PageSection title="Welcome back" description="Collapse the sidebar with the panel button: labels fade, icons stay put.">
            <p className="text-body text-fg-secondary">Switch tabs, fold the Workspace section, or dismiss the card.</p>
          </PageSection>
        </div>
      </AppShell>
    </div>
  );
}
