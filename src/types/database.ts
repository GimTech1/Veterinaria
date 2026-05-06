import type {
  Appointment,
  AppointmentFull,
  Invoice,
  InvoiceItem,
  MedicalRecord,
  Pet,
  Product,
  Profile,
  Service,
  StockMovement,
  Tutor,
  Vaccine,
} from './index';

type Insert<T, K extends keyof T = never> = Omit<T, 'id' | 'created_at' | 'updated_at' | K> &
  Partial<Pick<T, K>>;

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Insert<Profile>;
        Update: Partial<Profile>;
        Relationships: [];
      };
      tutors: {
        Row: Tutor;
        Insert: Insert<Tutor>;
        Update: Partial<Tutor>;
        Relationships: [];
      };
      pets: {
        Row: Pet;
        Insert: Insert<Pet, 'active'>;
        Update: Partial<Pet>;
        Relationships: [];
      };
      appointments: {
        Row: Appointment;
        Insert: Insert<Appointment, 'duration_minutes' | 'status'>;
        Update: Partial<Appointment>;
        Relationships: [];
      };
      medical_records: {
        Row: MedicalRecord;
        Insert: Insert<MedicalRecord>;
        Update: Partial<MedicalRecord>;
        Relationships: [];
      };
      vaccines: {
        Row: Vaccine;
        Insert: Insert<Vaccine>;
        Update: Partial<Vaccine>;
        Relationships: [];
      };
      products: {
        Row: Product;
        Insert: Insert<Product, 'unit' | 'sale_price' | 'stock_qty' | 'stock_min' | 'active'>;
        Update: Partial<Product>;
        Relationships: [];
      };
      stock_movements: {
        Row: StockMovement;
        Insert: Omit<StockMovement, 'id' | 'created_at'>;
        Update: Partial<StockMovement>;
        Relationships: [];
      };
      services: {
        Row: Service;
        Insert: Insert<Service, 'duration_minutes' | 'price' | 'active'>;
        Update: Partial<Service>;
        Relationships: [];
      };
      invoices: {
        Row: Invoice;
        Insert: Insert<Invoice, 'channel' | 'issued_at' | 'total' | 'discount' | 'status'>;
        Update: Partial<Invoice>;
        Relationships: [];
      };
      invoice_items: {
        Row: InvoiceItem;
        Insert: Omit<InvoiceItem, 'id' | 'total'>;
        Update: Partial<InvoiceItem>;
        Relationships: [];
      };
    };
    Views: {
      v_appointments_full: {
        Row: AppointmentFull;
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
