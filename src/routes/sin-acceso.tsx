import { Link, createFileRoute } from '@tanstack/react-router'
import { ShieldXIcon } from 'lucide-react'

import { Button } from '#/components/ui/button'
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { AuthStage } from '#/features/auth/components/auth-stage'

export const Route = createFileRoute('/sin-acceso')({
  head: () => ({
    meta: [{ title: 'Acceso restringido · SIRC' }],
  }),
  component: AccessDeniedPage,
})

function AccessDeniedPage() {
  return (
    <AuthStage>
      <Card className="w-full max-w-lg gap-0">
        <CardHeader className="border-b">
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShieldXIcon className="size-5" aria-hidden="true" />
            Acceso restringido
          </CardTitle>
          <CardDescription>
            La cuenta no tiene acceso al Registro de Candidaturas.
          </CardDescription>
        </CardHeader>
        <CardFooter className="justify-end">
          <Button
            render={<Link to="/login" preload="intent" />}
            nativeButton={false}
          >
            Volver al inicio de sesión
          </Button>
        </CardFooter>
      </Card>
    </AuthStage>
  )
}
