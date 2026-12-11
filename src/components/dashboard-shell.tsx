import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bot,
  ChevronLeft,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  ShoppingCart,
  UserRound,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { LanguagePicker } from "@/components/site-header";
import { HomeBrand } from "@/components/home-brand";
import BranchedMenu from "@/components/BranchedMenu";
import { Button } from "@/components/ui/button";
import { useCurrentUser, useRole } from "@/hooks/use-portal";
import { supabase } from "@/integrations/supabase/client";

const clientNav = [
  { label: "Overview", short: "Home", to: "/dashboard", icon: LayoutDashboard },
  { label: "My Automations", short: "Automations", to: "/dashboard/automations", icon: Bot },
  { label: "My Orders", short: "Orders", to: "/dashboard/orders", icon: CreditCard },
  {
    label: "Subscription Payments",
    short: "Payments",
    to: "/dashboard/payments",
    icon: CreditCard,
  },
  { label: "Profile Settings", short: "Profile", to: "/dashboard/profile", icon: UserRound },
] as const;

export function DashboardShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const { data: role } = useRole();
  const { data: user } = useCurrentUser();
  const staff = !!role && role !== "client";
  const isActive = (to: string) => path === to || (to !== "/dashboard" && path.startsWith(to));
  const activeLabel = clientNav.find((item) => isActive(item.to))?.label ?? "Overview";
  const initial = (user?.email ?? "S").charAt(0).toUpperCase();

  const navigation = (
    <>
      {" "}
      <div className="mb-8 flex items-center justify-between">
        <HomeBrand />
        <Button
          variant="ghost"
          size="icon"
          aria-label="Close navigation"
          className="xl:hidden"
          onClick={() => setOpen(false)}
        >
          <ChevronLeft />
        </Button>
      </div>
      <div className="rounded-xl border border-sidebar-border/70 bg-sidebar/40 px-3 py-3">
        <BranchedMenu
          items={[
            {
              label: "Workspace",
              children: clientNav.slice(0, 3).map((item) => ({
                value: item.to,
                label: item.label,
                icon: <item.icon className="h-4 w-4" />,
              })),
            },
            {
              label: "Account & access",
              children: [
                ...clientNav.slice(3).map((item) => ({
                  value: item.to,
                  label: item.label,
                  icon: <item.icon className="h-4 w-4" />,
                })),
                ...(staff
                  ? [
                      {
                        value: role === "verifier" ? "/admin/verification" : "/admin",
                        label: "Admin Control Center",
                        icon: <ShieldCheck className="h-4 w-4" />,
                      },
                    ]
                  : []),
              ],
            },
          ]}
          defaultOpen={[0, 1]}
          defaultActive={clientNav.find((item) => path === item.to || (item.to !== "/dashboard" && path.startsWith(item.to)))?.to ?? "/dashboard"}
          color="var(--sidebar-foreground)"
          accentColor="var(--primary)"
          lineColor="var(--sidebar-border)"
          width={248}
          rowHeight={38}
          indent={38}
          onSelect={(value) => {
            setOpen(false);
            void navigate({ to: value as never });
          }}
          className="w-full"
        />
      </div>
      <div className="absolute inset-x-4 bottom-4 rounded-xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
        <strong className="block text-foreground">Need help?</strong>info@autumic.com
      </div>
    </>
  );
  return (
    <div className="customer-workspace min-h-screen bg-muted/25">
      <aside className="fixed inset-y-4 left-4 z-40 hidden w-72 overflow-y-auto rounded-2xl border border-border bg-sidebar p-4 pb-24 shadow-soft xl:block">
        {navigation}
      </aside>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 bg-sidebar p-4 pb-24">
          <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
          <SheetDescription className="sr-only">Choose a workspace page</SheetDescription>
          {navigation}
        </SheetContent>
      </Sheet>
      <div className="xl:pl-80">
        <header className="workspace-header sticky z-30 flex items-center justify-between px-3 sm:px-5">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open navigation"
            className="xl:hidden"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </Button>
          <div className="hidden min-w-0 flex-1 items-center gap-2 px-4 sm:flex">
            <span className="text-xs font-medium text-muted-foreground">Workspace</span>
            <span aria-hidden="true" className="text-muted-foreground">
              /
            </span>
            <span className="truncate text-sm font-semibold">{activeLabel}</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button asChild size="sm">
              <Link to="/dashboard/orders">
                <ShoppingCart className="h-4 w-4" />
                <span className="hidden sm:inline">New order</span>
                <span className="sm:hidden">Order</span>
              </Link>
            </Button>
            <span className="hidden sm:inline-flex">
              <LanguagePicker />
            </span>
            <Button
              variant="ghost"
              size="icon"
              title="Sign out"
              aria-label="Sign out"
              onClick={() => void supabase.auth.signOut()}
            >
              <LogOut />
            </Button>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground">
              {initial}
            </div>
          </div>
        </header>
        <div className="px-4 pt-4 sm:hidden">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Workspace
          </p>
          <p className="truncate text-lg font-bold">{activeLabel}</p>
        </div>
        <main className="mx-auto max-w-7xl px-4 pb-28 pt-4 sm:px-8 sm:pb-10 sm:pt-7 xl:pb-10">
          {children}
        </main>
        <nav
          aria-label="Quick dashboard navigation"
          className="workspace-tabbar fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 gap-1 rounded-2xl border border-border bg-sidebar/95 p-1.5 shadow-soft xl:hidden"
        >
          {clientNav.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10px] font-semibold transition-colors active:scale-95 ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                <span className="w-full truncate text-center">{item.short}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
