import { NavLink, useLocation } from "react-router-dom"
import {
  LayoutDashboardIcon,
  PackageIcon,
  UsersIcon,
  CreditCardIcon,
  ShoppingCartIcon,
  SettingsIcon,
  LogOutIcon,
  TicketIcon,
  ShirtIcon,
  ReceiptIcon,
  FileTextIcon,
  LineChartIcon,
  TrophyIcon,
  MessageSquareIcon,
  AwardIcon,
  NewspaperIcon,
} from "lucide-react"
import brickLogo from "@/assets/brick-logo.svg"
import { NotificationsBell } from "@/components/notifications/NotificationsBell"
import { useAuth } from "@/context/AuthContext"
import { useNavBadges } from "@/hooks/use-nav-badges"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const navGroups = [
  {
    label: "Home",
    isLabelHidden: true,
    items: [{ label: "Home", to: "/", icon: LayoutDashboardIcon }],
  },
  {
    label: "Finance",
    items: [
      { label: "Sales", to: "/sales", icon: ReceiptIcon },
      { label: "Orders", to: "/orders", icon: ShoppingCartIcon },
      { label: "Coupons", to: "/coupons", icon: TicketIcon },
      { label: "Analytics", to: "/analytics", icon: LineChartIcon },
    ],
  },
  {
    label: "Store",
    items: [
      { label: "Lego products", to: "/products", icon: PackageIcon },
      { label: "Merch", to: "/merch", icon: ShirtIcon },
      { label: "Plans", to: "/plans", icon: CreditCardIcon },
    ],
  },
  {
    label: "Customers",
    items: [{ label: "Customers", to: "/subscribers", icon: UsersIcon }],
  },
  {
    label: "Content",
    items: [
      { label: "Content", to: "/content", icon: FileTextIcon },
      { label: "Articles", to: "/articles", icon: NewspaperIcon },
    ],
  },
  {
    label: "Engagement",
    items: [
      { label: "Rewards", to: "/achievements", icon: TrophyIcon },
      { label: "Points", to: "/points", icon: AwardIcon },
      { label: "Community", to: "/community", icon: MessageSquareIcon },
    ],
  },
]

const navSecondary = [
  { label: "Settings", to: "/settings", icon: SettingsIcon },
]

export function AppSidebar() {
  const { pathname } = useLocation()
  const { session, signOut } = useAuth()
  const badges = useNavBadges(pathname)

  function isActive(to: string) {
    return to === "/" ? pathname === "/" : pathname.startsWith(to)
  }

  return (
    <Sidebar collapsible="icon" role="complementary" aria-label="Sidebar">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <NavLink to="/">
                <img
                  src={brickLogo}
                  alt=""
                  className="size-8 shrink-0 object-contain"
                />
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold">BRICKTIME</span>
                  <span className="text-xs text-muted-foreground">Admin</span>
                </div>
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <NotificationsBell />
        </SidebarMenu>
      </SidebarHeader>

      <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col">
        <SidebarContent>
          {navGroups.map((group) => (
            <SidebarGroup
              key={group.label}
              role="group"
              aria-labelledby={`nav-group-${group.label}`}
            >
              <SidebarGroupLabel
                id={`nav-group-${group.label}`}
                className={group.isLabelHidden ? "sr-only" : undefined}
              >
                {group.label}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.to}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive(item.to)}
                        tooltip={item.label}
                      >
                        <NavLink to={item.to}>
                          <item.icon />
                          <span>{item.label}</span>
                        </NavLink>
                      </SidebarMenuButton>
                      {!isActive(item.to) && (badges[item.to] ?? 0) > 0 && (
                        <SidebarMenuBadge className="bg-primary text-primary-foreground peer-hover/menu-button:text-primary-foreground peer-data-active/menu-button:text-primary-foreground">
                          <span className="sr-only">
                            {badges[item.to]} new in {item.label}
                          </span>
                          <span aria-hidden="true">
                            {badges[item.to] > 99 ? "99+" : badges[item.to]}
                          </span>
                        </SidebarMenuBadge>
                      )}
                      {!isActive(item.to) && (badges[item.to] ?? 0) > 0 && (
                        // The count badge is hidden when the sidebar is icon-only.
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute end-1 top-1 hidden size-2 rounded-full bg-primary group-data-[collapsible=icon]:block"
                        />
                      )}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}

          <SidebarGroup className="mt-auto">
            <SidebarGroupContent>
              <SidebarMenu>
                {navSecondary.map((item) => (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(item.to)}
                      tooltip={item.label}
                    >
                      <NavLink to={item.to}>
                        <item.icon />
                        <span>{item.label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </nav>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild className="cursor-default">
              <div>
                <Avatar aria-hidden="true" className="size-8 rounded-lg">
                  <AvatarFallback className="rounded-lg">
                    {session?.user.email?.[0].toUpperCase() ?? "A"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-col gap-0.5 leading-none">
                  <span className="truncate text-sm font-semibold">
                    {session?.user.email ?? ""}
                  </span>
                  <span className="text-xs text-muted-foreground">Admin</span>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={signOut}
              className="text-muted-foreground hover:text-destructive"
            >
              <LogOutIcon className="size-4" />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
