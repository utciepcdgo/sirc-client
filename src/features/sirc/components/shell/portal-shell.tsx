import { useState } from 'react'
import { motion } from 'motion/react'
import { useQueryClient } from '@tanstack/react-query'
import {
  Link,
  Outlet,
  useNavigate,
  useRouterState,
} from '@tanstack/react-router'
import {
  ChevronsUpDownIcon,
  ClipboardListIcon,
  FilePlus2Icon,
  HomeIcon,
  LogOutIcon,
} from 'lucide-react'

import { ThemeToggle } from '#/components/theme-toggle'
import { Avatar, AvatarFallback } from '#/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { Separator } from '#/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '#/components/ui/sidebar'
import { Spinner } from '#/components/ui/spinner'
import { TooltipProvider } from '#/components/ui/tooltip'
import { authQueryKeys, logout } from '#/features/auth/api/auth.api'
import type { AuthUser } from '#/features/auth/types/auth.types'
import { sircQueryKeys } from '#/features/sirc/api/context.api'
import type { SircContext } from '#/features/sirc/types/context.types'

type NavTarget = '/' | '/solicitudes' | '/solicitudes/nueva'

export function PortalShell({
  user,
  context,
}: {
  user: AuthUser
  context: SircContext
}) {
  const activeProcess = context.processes.at(0)
  const mayCreate =
    user.roles.includes('admin') ||
    user.permissions.includes('sirc-candidacy-create')

  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })

  return (
    <TooltipProvider delay={200}>
      <SidebarProvider>
        <a className="skip-link" href="#main-content">
          Ir al contenido
        </a>

        <AppSidebar user={user} mayCreate={mayCreate} pathname={pathname} />

        <SidebarInset className="min-w-0">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-1 data-[orientation=vertical]:h-4"
            />
            <p className="min-w-0 truncate text-sm font-medium text-muted-foreground">
              {activeProcess?.name ?? 'Sin proceso activo'}
            </p>
            <div className="ml-auto flex items-center gap-1">
              <ThemeToggle />
            </div>
          </header>

          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 px-4 py-6 outline-none sm:px-6 sm:py-8"
          >
            <motion.div
              key={pathname}
              className="w-full"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}

function AppSidebar({
  user,
  mayCreate,
  pathname,
}: {
  user: AuthUser
  mayCreate: boolean
  pathname: string
}) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="items-center gap-1.5 border-b px-2 py-3">
        <Link
          to="/"
          preload="intent"
          aria-label="Registro de Candidaturas, ir al inicio"
          className="block w-3/5 max-w-16"
        >
          <img
            src="/logo.svg"
            alt="IEPC Durango"
            className="h-auto w-full object-contain dark:brightness-100"
          />
        </Link>
        <div className="w-full text-center">
          <span className="text-xs font-semibold text-balance group-data-[collapsible=icon]:hidden">
            Registro de Candidaturas
          </span>
          <span className="hidden text-sm font-semibold group-data-[collapsible=icon]:inline">
            SIRC
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Expedientes</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <NavItem
                to="/"
                label="Inicio"
                icon={HomeIcon}
                isActive={pathname === '/'}
              />
              <NavItem
                to="/solicitudes"
                label="Solicitudes"
                icon={ClipboardListIcon}
                isActive={
                  pathname === '/solicitudes' ||
                  (pathname.startsWith('/solicitudes') &&
                    pathname !== '/solicitudes/nueva')
                }
              />
              {mayCreate ? (
                <NavItem
                  to="/solicitudes/nueva"
                  label="Nueva solicitud"
                  icon={FilePlus2Icon}
                  isActive={pathname === '/solicitudes/nueva'}
                />
              ) : null}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <UserMenu user={user} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}

function NavItem({
  to,
  label,
  icon: Icon,
  isActive,
}: {
  to: NavTarget
  label: string
  icon: typeof HomeIcon
  isActive: boolean
}) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        tooltip={label}
        render={<Link to={to} preload="intent" />}
      >
        <Icon aria-hidden="true" />
        <span>{label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function UserMenu({ user }: { user: AuthUser }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout() {
    setIsLoggingOut(true)

    try {
      await logout()
    } finally {
      queryClient.removeQueries({ queryKey: authQueryKeys.all })
      queryClient.removeQueries({ queryKey: sircQueryKeys.all })
      await navigate({ to: '/login', search: { redirect: '/' } })
      setIsLoggingOut(false)
    }
  }

  const initial = user.name.trim().charAt(0).toUpperCase() || 'U'

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton
            size="lg"
            className="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
          >
            <Avatar className="size-8 rounded-md">
              <AvatarFallback className="rounded-md bg-primary text-xs font-semibold text-primary-foreground">
                {initial}
              </AvatarFallback>
            </Avatar>
            <span className="grid min-w-0 flex-1 text-left leading-tight">
              <span className="truncate text-sm font-medium">{user.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {user.email}
              </span>
            </span>
            <ChevronsUpDownIcon className="ml-auto size-4 text-muted-foreground" />
          </SidebarMenuButton>
        }
      />
      <DropdownMenuContent
        side="top"
        align="end"
        sideOffset={8}
        className="w-(--anchor-width) min-w-56"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="p-0 font-normal">
            <div className="flex items-center gap-2 px-1.5 py-1.5">
              <Avatar className="size-8 rounded-md">
                <AvatarFallback className="rounded-md bg-primary text-xs font-semibold text-primary-foreground">
                  {initial}
                </AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 flex-1 leading-tight">
                <span className="truncate text-sm font-medium">
                  {user.name}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {user.email}
                </span>
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={isLoggingOut}
          onClick={() => void handleLogout()}
        >
          {isLoggingOut ? <Spinner /> : <LogOutIcon />}
          {isLoggingOut ? 'Saliendo…' : 'Cerrar sesión'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
