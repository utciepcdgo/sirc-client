import { motion } from 'motion/react'

import { ThemeToggle } from '#/components/theme-toggle'

export function AuthStage({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-stage">
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <ThemeToggle />
      </div>

      <div className="flex w-full flex-col items-center gap-6">
        <motion.div
          className="flex flex-col items-center gap-3"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <motion.img
            src="/logo.png"
            alt="IEPC Durango"
            className="h-16 w-auto object-contain dark:brightness-[0.9] dark:invert"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
          />
          <span className="text-sm font-medium text-muted-foreground">
            Registro de Candidaturas
          </span>
        </motion.div>

        <motion.div
          className="flex w-full flex-col items-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4, ease: 'easeOut' }}
        >
          {children}
        </motion.div>
      </div>
    </main>
  )
}
