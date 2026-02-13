export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string
                    email: string | null
                    created_at: string
                    updated_at: string | null
                }
                Insert: {
                    id: string
                    email?: string | null
                    created_at?: string
                    updated_at?: string | null
                }
                Update: {
                    id?: string
                    email?: string | null
                    created_at?: string
                    updated_at?: string | null
                }
            }
            schedule_types: {
                Row: {
                    id: string
                    user_id: string
                    label: string
                    color_hex: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    label: string
                    color_hex: string
                    created_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    label?: string
                    color_hex?: string
                    created_at?: string
                }
            }
            schedules: {
                Row: {
                    id: string
                    user_id: string
                    type_id: string
                    day_of_week: number
                    start_time: string
                    end_time: string
                    title: string
                    description: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    type_id: string
                    day_of_week: number
                    start_time: string
                    end_time: string
                    title: string
                    description?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    type_id?: string
                    day_of_week?: number
                    start_time?: string
                    end_time?: string
                    title?: string
                    description?: string | null
                    created_at?: string
                }
            }
        }
    }
}
