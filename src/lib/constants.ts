import type {
  ApplicationType,
  AppointmentStatus,
  AppointmentType,
  PetSpecies,
  ProductCategory,
  ServiceCategory,
  InvoiceStatus,
  PaymentMethod,
} from '@/types';

export const SPECIES_LABEL: Record<PetSpecies, string> = {
  dog: 'Cão',
  cat: 'Gato',
  bird: 'Ave',
  rabbit: 'Coelho',
  rodent: 'Roedor',
  reptile: 'Réptil',
  other: 'Outro',
};

/** Cor (Tailwind) associada a cada espécie — usada em ribbons/badges. */
export const SPECIES_ACCENT: Record<PetSpecies, { dot: string; ribbon: string; chip: string }> = {
  dog:     { dot: 'bg-brand-600', ribbon: 'bg-brand-600', chip: 'bg-brand-50 text-brand-700' },
  cat:     { dot: 'bg-sky-400',   ribbon: 'bg-sky-400',   chip: 'bg-sky-100 text-sky-700' },
  bird:    { dot: 'bg-sun-400',   ribbon: 'bg-sun-400',   chip: 'bg-sun-100 text-sun-700' },
  rabbit:  { dot: 'bg-brand-300', ribbon: 'bg-brand-300', chip: 'bg-brand-50 text-brand-700' },
  rodent:  { dot: 'bg-cream-400', ribbon: 'bg-cream-400', chip: 'bg-cream-200 text-ink-600' },
  reptile: { dot: 'bg-sky-500',   ribbon: 'bg-sky-500',   chip: 'bg-sky-50 text-sky-700' },
  other:   { dot: 'bg-ink-300',   ribbon: 'bg-ink-300',   chip: 'bg-cream-200 text-ink-500' },
};

export const APPOINTMENT_TYPE_LABEL: Record<AppointmentType, string> = {
  consulta: 'Consulta',
  retorno: 'Retorno',
  vacina: 'Vacina',
  exame: 'Exame',
  cirurgia: 'Cirurgia',
  banho_tosa: 'Banho & Tosa',
  emergencia: 'Emergência',
};

export const APPOINTMENT_TYPE_TONE: Record<AppointmentType, 'brand' | 'sky' | 'sun' | 'danger' | 'neutral'> = {
  consulta:   'brand',
  retorno:    'brand',
  vacina:     'sky',     // ciano = "saúde / em dia"
  exame:      'neutral',
  cirurgia:   'brand',   // terracotta — situação importante
  banho_tosa: 'sun',     // amarelo — leve, divertido
  emergencia: 'danger',
};

export const APPOINTMENT_STATUS_LABEL: Record<AppointmentStatus, string> = {
  agendado: 'Agendado',
  confirmado: 'Confirmado',
  em_atendimento: 'Em atendimento',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
  faltou: 'Faltou',
};

export const APPOINTMENT_STATUS_TONE: Record<AppointmentStatus, 'neutral' | 'info' | 'success' | 'warning' | 'danger'> = {
  agendado: 'info',
  confirmado: 'info',
  em_atendimento: 'warning',
  concluido: 'success',
  cancelado: 'neutral',
  faltou: 'danger',
};

export const APPLICATION_TYPE_LABEL: Record<ApplicationType, string> = {
  vermifugo: 'Vermífugo',
  antipulgas: 'Antipulgas',
  antibiotico: 'Antibiótico',
  anti_inflamatorio: 'Anti-inflamatório',
  soro: 'Soro / Hidratação',
  medicacao: 'Medicação',
  procedimento: 'Procedimento',
  outro: 'Outro',
};

export const PRODUCT_CATEGORY_LABEL: Record<ProductCategory, string> = {
  medicamento: 'Medicamento',
  vacina: 'Vacina',
  alimento: 'Alimento',
  acessorio: 'Acessório',
  higiene: 'Higiene',
  servico: 'Serviço',
  outro: 'Outro',
};

export const SERVICE_CATEGORY_LABEL: Record<ServiceCategory, string> = {
  banho: 'Banho',
  tosa: 'Tosa',
  consulta: 'Consulta',
  exame: 'Exame',
  cirurgia: 'Cirurgia',
  vacina: 'Vacina',
  hospedagem: 'Hospedagem',
  adestramento: 'Adestramento',
  outro: 'Outro',
};

export const INVOICE_STATUS_LABEL: Record<InvoiceStatus, string> = {
  aberta: 'Em aberto',
  paga: 'Paga',
  vencida: 'Vencida',
  cancelada: 'Cancelada',
};

export const INVOICE_STATUS_TONE: Record<InvoiceStatus, 'neutral' | 'info' | 'success' | 'warning' | 'danger'> = {
  aberta: 'info',
  paga: 'success',
  vencida: 'danger',
  cancelada: 'neutral',
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  pix: 'PIX',
  dinheiro: 'Dinheiro',
  debito: 'Débito',
  credito: 'Crédito',
  transferencia: 'Transferência',
  outro: 'Outro',
};
