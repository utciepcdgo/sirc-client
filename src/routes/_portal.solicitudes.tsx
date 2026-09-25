import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_portal/solicitudes')({
  component: ApplicationsLayout,
})

function ApplicationsLayout() {
  return <Outlet />
}
