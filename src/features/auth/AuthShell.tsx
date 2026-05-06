import type { ReactNode } from 'react';
import { Brand } from '@/layouts/Sidebar';

interface AuthShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr]">
      {/* Painel esquerdo — terracotta com toques ciano + amarelo */}
      <div className="hidden lg:flex relative overflow-hidden bg-brand-700 p-12 flex-col justify-between text-white">
        <div className="absolute inset-0 pattern-paws-light opacity-100" aria-hidden />
        <div className="absolute -bottom-16 -right-12 h-80 w-80 rounded-full bg-sky-400/25 blur-3xl" aria-hidden />
        <div className="absolute -top-20 -left-10 h-64 w-64 rounded-full bg-sun-400/20 blur-3xl" aria-hidden />

        <div className="relative">
          <Brand />
        </div>

        <div className="relative max-w-md">
          <p className="font-display text-3xl leading-tight">
            Gestão completa para clínicas veterinárias e pet shops.
          </p>
          <p className="text-brand-100 text-sm mt-4 leading-relaxed">
            Agenda, prontuários, vacinas, estoque, banho & tosa e PDV em um único sistema.
            Cada pet com o histórico inteiro num só lugar.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-3 text-xs">
            <Feature label="Agenda" />
            <Feature label="Prontuários" />
            <Feature label="Vacinas" />
            <Feature label="Estoque" />
            <Feature label="Banho & tosa" />
            <Feature label="PDV" />
          </div>
        </div>

        <div className="relative text-brand-100/70 text-xs">
          © {new Date().getFullYear()} PetLuxe — Cuidado profissional, com carinho.
        </div>
      </div>

      {/* Formulário */}
      <div className="flex flex-col justify-center px-6 sm:px-12 py-12 bg-cream-50">
        <div className="lg:hidden mb-10">
          <Brand />
        </div>
        <div className="max-w-md w-full mx-auto animate-fade-in">
          <h1 className="heading-display text-3xl">{title}</h1>
          {subtitle && <p className="text-ink-400 text-sm mt-2 mb-8">{subtitle}</p>}
          {children}
        </div>
      </div>
    </div>
  );
}

function Feature({ label }: { label: string }) {
  return (
    <div className="px-3 py-2 rounded-lg bg-white/10 border border-white/15 text-center">
      {label}
    </div>
  );
}
