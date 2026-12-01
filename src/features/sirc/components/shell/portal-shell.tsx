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
  UserRoundIcon,
} from 'lucide-react'

import { ThemeToggle } from '#/components/theme-toggle'
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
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
import {
  accreditationKey,
  portalAccreditations,
  PortalAccreditationContext,
} from '#/features/sirc/lib/portal-accreditation'
import type { PortalAccreditation } from '#/features/sirc/lib/portal-accreditation'
import type { SircContext } from '#/features/sirc/types/context.types'
import { RegistrationCountdown } from './registration-countdown'

type NavTarget = '/' | '/solicitudes' | '/solicitudes/nueva'

export function PortalShell({
  user,
  context,
}: {
  user: AuthUser
  context: SircContext
}) {
  const activeProcess = context.processes.at(0)
  const accreditations = portalAccreditations(context)
  const accreditedParties = accreditations.filter(
    (item) => item.kind === 'political_party',
  )
  const accountEmblemUrl =
    accreditedParties.length === 1 ? accreditedParties[0].logoUrl : undefined
  const [selection, setSelection] = useState<{
    userId: AuthUser['id']
    key: string
  }>()
  const accreditation =
    accreditations.length === 1
      ? accreditations[0]
      : accreditations.find(
          (item) =>
            selection?.userId === user.id &&
            accreditationKey(item) === selection.key,
        )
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

        <AppSidebar
          user={user}
          mayCreate={mayCreate}
          pathname={pathname}
          activeProcess={activeProcess}
          accountEmblemUrl={accountEmblemUrl}
        />

        <SidebarInset className="min-w-0">
          <header className="sticky top-0 z-30 flex min-h-14 items-center gap-2.5 border-b bg-background px-4 py-2">
            <SidebarTrigger
              aria-label="Mostrar u ocultar la barra lateral"
              className="-ml-1"
            />
            <Separator
              orientation="vertical"
              className="mr-1 data-[orientation=vertical]:h-4"
            />
            {accreditations.length > 0 ? (
              <PortalAccreditationMark
                accreditation={accreditation}
                options={accreditations}
                onChange={(key) => setSelection({ userId: user.id, key })}
              />
            ) : null}
            <p
              className={
                accreditations.length > 0
                  ? 'ml-auto hidden min-w-0 truncate text-sm text-muted-foreground lg:block'
                  : 'min-w-0 flex-1 text-sm text-muted-foreground'
              }
            >
              {activeProcess?.name ?? 'Sin proceso activo'}
            </p>
            <div className="ml-auto flex shrink-0 items-center gap-1">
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
              <PortalAccreditationContext.Provider
                value={accreditation ?? null}
              >
                <Outlet />
              </PortalAccreditationContext.Provider>
            </motion.div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}

function PortalAccreditationMark({
  accreditation,
  options,
  onChange,
}: {
  accreditation?: PortalAccreditation
  options: PortalAccreditation[]
  onChange: (key: string) => void
}) {
  const items = options.map((option) => ({
    label: option.name,
    value: accreditationKey(option),
  }))

  return (
    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
      {accreditation ? (
        <Avatar
          className="size-10 shrink-0 rounded-none after:hidden sm:size-12"
          aria-hidden="true"
        >
          {accreditation.logoUrl ? (
            <AvatarImage
              src={accreditation.logoUrl}
              alt=""
              className="rounded-none object-contain"
            />
          ) : null}
          <AvatarFallback className="rounded-md">
            {accreditation.kind === 'political_party' ? (
              accreditation.acronym?.trim() ||
              accreditation.name.slice(0, 2).toLocaleUpperCase('es-MX')
            ) : (
              <UserRoundIcon />
            )}
          </AvatarFallback>
        </Avatar>
      ) : null}
      {options.length > 1 ? (
        <Select
          items={items}
          value={accreditation ? accreditationKey(accreditation) : null}
          onValueChange={(value) => value && onChange(value)}
        >
          <SelectTrigger
            aria-label="Acreditación de la cuenta"
            className="min-h-10 min-w-0 w-full whitespace-normal data-[size=default]:h-auto *:data-[slot=select-value]:line-clamp-none"
          >
            <SelectValue
              className="min-w-0 wrap-anywhere"
              placeholder="Seleccionar acreditación"
            />
          </SelectTrigger>
          <SelectContent
            alignItemWithTrigger={false}
            className="max-w-[calc(100vw-2rem)]"
          >
            <SelectGroup>
              {items.map((item) => (
                <SelectItem
                  key={item.value}
                  value={item.value}
                  className="whitespace-normal"
                >
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      ) : (
        <p className="min-w-0 wrap-anywhere text-sm font-semibold">
          {accreditation?.name}
        </p>
      )}
    </div>
  )
}

function AppSidebar({
  user,
  mayCreate,
  pathname,
  activeProcess,
  accountEmblemUrl,
}: {
  user: AuthUser
  mayCreate: boolean
  pathname: string
  activeProcess: SircContext['processes'][number] | undefined
  accountEmblemUrl?: string | null
}) {
  return (
    <Sidebar side="left" collapsible="icon">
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
        {activeProcess ? (
          <RegistrationCountdown process={activeProcess} />
        ) : null}
        <SidebarMenu>
          <SidebarMenuItem>
            <UserMenu user={user} emblemUrl={accountEmblemUrl} />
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

function UserMenu({
  user,
  emblemUrl,
}: {
  user: AuthUser
  emblemUrl?: string | null
}) {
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

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton
            size="lg"
            className="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
          >
            <AccountAvatar name={user.name} emblemUrl={emblemUrl} />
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
              <AccountAvatar name={user.name} emblemUrl={emblemUrl} />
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

function AccountAvatar({
  name,
  emblemUrl,
}: {
  name: string
  emblemUrl?: string | null
}) {
  return (
    <Avatar aria-hidden="true" className="size-8 rounded-md after:hidden">
      {emblemUrl ? (
        <AvatarImage
          src={emblemUrl}
          alt=""
          className="rounded-md object-contain"
        />
      ) : null}
      <AvatarFallback className="rounded-md bg-primary text-xs font-semibold text-primary-foreground">
        {name.trim().charAt(0).toLocaleUpperCase('es-MX') || 'U'}
      </AvatarFallback>
    </Avatar>
  )
}
