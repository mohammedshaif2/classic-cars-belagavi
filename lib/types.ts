export type Role = 'admin' | 'manager' | 'sales' | 'viewer'

export type Profile = {
  id: string
  email: string
  full_name?: string
  phone?: string
  role: Role
}

export type Vehicle = {
  id: string
  title?: string
  make: string
  model: string
  variant?: string
  year: number
  reg_no?: string
  price: number
  km: number
  status: 'Available' | 'Reserved' | 'Sold' | 'Under Inspection' | 'Inactive' | 'In Stock'
  fuel_type?: string
  transmission?: string
  body_type?: string
  exterior_colour?: string
  engine_cc?: number
  seating_capacity?: number
  previous_owners?: number
  emission_norm?: string
  mileage?: number
  manufacturing_month?: string
  airbags?: number
  warranty_expiry?: string
  rto_code?: string
  registration_state?: string
  registration_expiry?: string
  chassis_number?: string
  engine_number?: string
  compliance_details?: string
  insurance_company?: string
  insurance_policy_no?: string
  insurance_type?: string
  insurance_expiry?: string
  pucc_number?: string
  pucc_expiry?: string
  condition_rating?: string
  condition_description?: string
  available_keys?: number
  tyre_brand?: string
  tyre_fl?: number
  tyre_fr?: number
  tyre_rl?: number
  tyre_rr?: number
  tyre_spare?: number
  purchase_date?: string
  purchase_source?: string
  seller_name?: string
  seller_phone?: string
  purchase_price?: number
  additional_expenses?: number
  assigned_employee?: string
  hide_price?: boolean
  hide_marketplace?: boolean
  image_url?: string
  primary_image_url?: string
  photos?: string[]
  days_in_lot?: number
  created_at?: string
}

export type VehicleImage = {
  id: string
  vehicle_id: string
  image_url: string
  storage_path?: string
  is_primary: boolean
  category?: string
}

export type CustomerLead = {
  id: string
  customer_name: string
  phone: string
  alt_phone?: string
  location?: string
  inquiry_type?: string
  vehicle_interested_id?: string
  preferred_make?: string
  preferred_model?: string
  preferred_variant?: string
  preferred_year?: number
  fuel_preference?: string
  transmission_preference?: string
  budget_from?: number
  budget_to?: number
  source: string
  status: string
  temperature: string
  follow_up_date?: string
  assigned_employee?: string
  notes?: string
  created_at?: string
  updated_at?: string
}

export type SellerLead = {
  id: string
  make: string
  model: string
  variant?: string
  year: number
  km?: number
  fuel_type?: string
  transmission?: string
  reg_no?: string
  condition_rating?: string
  seller_name: string
  phone: string
  seller_location?: string
  asking_price: number
  estimated_buying_price?: number
  final_negotiated_price?: number
  wants_to_buy?: boolean
  source: string
  status?: string
  follow_up_date?: string
  assigned_employee?: string
  notes?: string
  converted_vehicle_id?: string
  created_at?: string
}

export type TestDrive = {
  id: string
  lead_id?: string
  customer_name: string
  customer_phone: string
  vehicle_id: string
  drive_date: string
  drive_time?: string
  assigned_employee?: string
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'No Show'
  notes?: string
  created_at?: string
}

export type WatchlistItem = {
  id: string
  vehicle_id: string
  customer_name?: string
  customer_phone?: string
  remarks?: string
  created_at?: string
}

export type Sale = {
  id: string
  vehicle_id: string
  customer_id?: string
  customer_name: string
  customer_phone?: string
  selling_price: number
  discount?: number
  booking_amount?: number
  remaining_amount?: number
  payment_status?: string
  sale_date: string
  salesperson?: string
  notes?: string
  created_at?: string
}