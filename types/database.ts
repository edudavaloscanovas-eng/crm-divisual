export type ContactStatus = 'lead' | 'prospect' | 'customer'
export type DealStage = 'lead' | 'qualified' | 'discovery' | 'proposal' | 'negotiation' | 'won'
export type ActivityType = 'call' | 'meet' | 'email_in' | 'email_out' | 'note' | 'stage' | 'task'

export interface Profile {
  id: string
  name: string
  role: string
  initials: string
  created_at: string
}

export interface Company {
  id: string
  name: string
  industry: string | null
  website: string | null
  user_id: string
  created_at: string
}

export interface Contact {
  id: string
  name: string
  title: string | null
  company_id: string | null
  company: string | null
  status: ContactStatus
  email: string | null
  phone: string | null
  value: number
  owner_id: string | null
  source: string | null
  industry: string | null
  last_activity: string | null
  tags: string[]
  user_id: string
  created_at: string
}

export interface Deal {
  id: string
  title: string
  contact_id: string | null
  company_id: string | null
  company: string | null
  value: number
  stage: DealStage
  close_date: string | null
  owner_id: string | null
  service: string | null
  probability: number
  days_in_stage: number
  notes: string | null
  user_id: string
  created_at: string
  updated_at: string
}

export interface Activity {
  id: string
  type: ActivityType
  contact_id: string | null
  deal_id: string | null
  title: string
  body: string | null
  scheduled_at: string | null
  done: boolean
  created_by_id: string | null
  created_by_name: string | null
  user_id: string
  created_at: string
}

export type ActivityInsert = {
  type: ActivityType
  contact_id?: string | null
  deal_id?: string | null
  title: string
  body?: string | null
  scheduled_at?: string | null
  done?: boolean
  created_by_id?: string | null
  created_by_name?: string | null
  user_id: string
}

export type ContactInsert = {
  name: string
  title?: string | null
  company_id?: string | null
  company?: string | null
  status?: ContactStatus
  email?: string | null
  phone?: string | null
  value?: number
  owner_id?: string | null
  source?: string | null
  industry?: string | null
  last_activity?: string | null
  tags?: string[]
  user_id: string
}

export type DealInsert = {
  title: string
  contact_id?: string | null
  company_id?: string | null
  company?: string | null
  value?: number
  stage?: DealStage
  close_date?: string | null
  owner_id?: string | null
  service?: string | null
  probability?: number
  days_in_stage?: number
  notes?: string | null
  user_id: string
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: { id: string; name?: string; role?: string; initials?: string }
        Update: { name?: string; role?: string; initials?: string }
        Relationships: []
      }
      companies: {
        Row: Company
        Insert: { name: string; industry?: string | null; website?: string | null; user_id: string }
        Update: { name?: string; industry?: string | null; website?: string | null }
        Relationships: []
      }
      contacts: {
        Row: Contact
        Insert: ContactInsert
        Update: Partial<ContactInsert>
        Relationships: []
      }
      deals: {
        Row: Deal
        Insert: DealInsert
        Update: Partial<DealInsert>
        Relationships: []
      }
      activities: {
        Row: Activity
        Insert: ActivityInsert
        Update: Partial<ActivityInsert>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      contact_status: ContactStatus
      deal_stage: DealStage
      activity_type: ActivityType
    }
    CompositeTypes: Record<string, never>
  }
}
