export type UserRole = 'admin' | 'vet' | 'staff' | 'reception';

export interface ClinicSettings {
  id: number;
  name: string;
  legal_name: string | null;
  cnpj: string | null;
  vet_council: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  logo_url: string | null;
  primary_color: string | null;
  receipt_footer: string | null;
  prescription_footer: string | null;
  whatsapp_provider: 'zapi' | 'evolution' | 'none' | null;
  whatsapp_endpoint: string | null;
  whatsapp_token: string | null;
  created_at: string;
  updated_at: string;
}

export type PetSpecies = 'dog' | 'cat' | 'bird' | 'rabbit' | 'rodent' | 'reptile' | 'other';
export type PetSex = 'male' | 'female' | 'unknown';

export type AppointmentType =
  | 'consulta'
  | 'retorno'
  | 'vacina'
  | 'exame'
  | 'cirurgia'
  | 'banho_tosa'
  | 'emergencia';

export type AppointmentStatus =
  | 'agendado'
  | 'confirmado'
  | 'em_atendimento'
  | 'concluido'
  | 'cancelado'
  | 'faltou';

export type ProductCategory =
  | 'medicamento'
  | 'vacina'
  | 'alimento'
  | 'acessorio'
  | 'higiene'
  | 'servico'
  | 'outro';

export type ServiceCategory =
  | 'banho'
  | 'tosa'
  | 'consulta'
  | 'exame'
  | 'cirurgia'
  | 'vacina'
  | 'hospedagem'
  | 'adestramento'
  | 'outro';

export type StockMovementType = 'entrada' | 'saida' | 'ajuste' | 'perda';

export type ApplicationType =
  | 'vermifugo'
  | 'antipulgas'
  | 'antibiotico'
  | 'anti_inflamatorio'
  | 'soro'
  | 'medicacao'
  | 'procedimento'
  | 'outro';

export type InvoiceStatus = 'aberta' | 'paga' | 'vencida' | 'cancelada';
export type InvoiceChannel = 'clinica' | 'petshop' | 'online';
export type PaymentMethod = 'pix' | 'dinheiro' | 'debito' | 'credito' | 'transferencia' | 'outro';

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  role: UserRole;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface Tutor {
  id: string;
  full_name: string;
  email: string | null;
  phone: string;
  document: string | null;
  birth_date: string | null;
  address_street: string | null;
  address_number: string | null;
  address_complement: string | null;
  address_district: string | null;
  address_city: string | null;
  address_state: string | null;
  address_zip: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Pet {
  id: string;
  tutor_id: string;
  name: string;
  species: PetSpecies;
  breed: string | null;
  sex: PetSex | null;
  birth_date: string | null;
  weight_kg: number | null;
  color: string | null;
  microchip: string | null;
  neutered: boolean | null;
  allergies: string | null;
  observations: string | null;
  photo_url: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PetWithTutor extends Pet {
  tutor: Pick<Tutor, 'id' | 'full_name' | 'phone'> | null;
}

export interface Appointment {
  id: string;
  pet_id: string;
  vet_id: string | null;
  scheduled_at: string;
  duration_minutes: number;
  type: AppointmentType;
  status: AppointmentStatus;
  reason: string | null;
  notes: string | null;
  price: number | null;
  created_at: string;
  updated_at: string;
}

export interface AppointmentFull {
  id: string;
  scheduled_at: string;
  duration_minutes: number;
  type: AppointmentType;
  status: AppointmentStatus;
  reason: string | null;
  price: number | null;
  pet_id: string;
  pet_name: string;
  pet_species: PetSpecies;
  pet_photo_url: string | null;
  tutor_id: string;
  tutor_name: string;
  tutor_phone: string;
  vet_id: string | null;
  vet_name: string | null;
}

export interface MedicalRecord {
  id: string;
  pet_id: string;
  vet_id: string | null;
  appointment_id: string | null;
  occurred_at: string;
  anamnesis: string | null;
  symptoms: string | null;
  diagnosis: string | null;
  treatment: string | null;
  prescription: string | null;
  weight_kg: number | null;
  temperature: number | null;
  heart_rate: number | null;
  respiratory_rate: number | null;
  attachments: unknown;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  pet_id: string;
  medical_record_id: string | null;
  vet_id: string | null;
  product_id: string | null;
  type: ApplicationType;
  name: string;
  dose: string | null;
  batch: string | null;
  applied_at: string;
  next_application_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Prescription {
  id: string;
  pet_id: string;
  medical_record_id: string | null;
  vet_id: string | null;
  issued_at: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface PrescriptionItem {
  id: string;
  prescription_id: string;
  product_id: string | null;
  description: string;
  dosage: string | null;
  frequency: string | null;
  duration: string | null;
  quantity: number | null;
  instructions: string | null;
}

export interface Vaccine {
  id: string;
  pet_id: string;
  vet_id: string | null;
  name: string;
  manufacturer: string | null;
  batch: string | null;
  applied_at: string;
  next_dose_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string | null;
  category: ProductCategory;
  unit: string;
  cost_price: number | null;
  sale_price: number;
  stock_qty: number;
  stock_min: number;
  expires_at: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StockMovement {
  id: string;
  product_id: string;
  movement_type: StockMovementType;
  quantity: number;
  reason: string | null;
  unit_cost: number | null;
  created_by: string | null;
  created_at: string;
}

export interface Service {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string | null;
  duration_minutes: number;
  price: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Invoice {
  id: string;
  tutor_id: string | null;
  pet_id: string | null;
  appointment_id: string | null;
  walk_in_customer: string | null;
  channel: InvoiceChannel;
  issued_at: string;
  due_at: string | null;
  paid_at: string | null;
  total: number;
  discount: number;
  status: InvoiceStatus;
  payment_method: PaymentMethod | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  product_id: string | null;
  service_id: string | null;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}
