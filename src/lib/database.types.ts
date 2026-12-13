export type UserRole = "customer" | "admin" | "staff" | "sysadmin";
export type PropertyType = "House and Lot" | "Lot Only" | "Commercial Building" | "Condominium";
export type AvailabilityStatus = "Available" | "Reserved" | "Sold";
export type ReservationStatus = "Pending" | "Confirmed" | "Downpayment" | "Amortization" | "Fully Paid" | "Cancelled";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          email: string;
          role: UserRole;
          avatar: string | null;
          phone: string | null;
          address: string | null;
          id_verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          email: string;
          role?: UserRole;
          avatar?: string | null;
          phone?: string | null;
          address?: string | null;
          id_verified?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      properties: {
        Row: {
          id: string;
          code: string;
          name: string;
          type: PropertyType;
          project: string;
          price: number;
          price_per_sqm: number | null;
          area: number;
          lot_area: number | null;
          bedrooms: number;
          bathrooms: number;
          status: AvailabilityStatus;
          image: string;
          birds_eye_image: string | null;
          vicinity_map_image: string | null;
          description: string;
          features: string[];
          address: string;
          block: string;
          lot_number: string;
          house_model: string;
          floors: number;
          parking_slots: number;
          turnover_date: string;
          title_type: "TCT" | "CCT";
          gallery: string[];
          blueprint: { storeys: number; groundFloorRooms: string[]; secondFloorRooms: string[] };
          location_city: string;
          lot_id: string | null;
          condo_building_id: string | null;
          condo_floor: number | null;
          condo_unit: string | null;
          commercial_units: number | null;
          latitude: number | null;
          longitude: number | null;
          agent_id: string | null;
          created_at: string;
        };
      };
      reservations: {
        Row: {
          id: string;
          reservation_id: string;
          property_id: string;
          property_code: string;
          property_name: string;
          property_image: string;
          property_project: string;
          customer_id: string | null;
          customer_name: string;
          status: ReservationStatus;
          payment_scheme: "spot" | "inhouse" | "pagibig" | "bank";
          date_reserved: string;
          total_price: number;
          amount_paid: number;
          balance: number;
          cancel_reason: string | null;
          agent: string;
          created_at: string;
        };
        Insert: {
          reservation_id: string;
          property_id: string;
          property_code: string;
          property_name: string;
          property_image: string;
          property_project: string;
          customer_id?: string | null;
          customer_name: string;
          status?: ReservationStatus;
          payment_scheme?: "spot" | "inhouse" | "pagibig" | "bank";
          total_price: number;
          amount_paid?: number;
          balance: number;
          agent: string;
        };
      };
      chat_sessions: {
        Row: {
          session_id: string;
          customer_id: string;
          customer_name: string;
          agent_name: string;
          subject_type: "house" | "lot" | "unit";
          subject_id: string;
          subject_label: string;
          project_name: string;
          property_id: string | null;
          subject_price: number | null;
          subject_url: string;
          created_at: string;
          updated_at: string;
        };
      };
      chat_messages: {
        Row: {
          message_id: string;
          session_id: string;
          sender_role: "customer" | "agent";
          sender_name: string;
          body: string;
          topic: string | null;
          created_at: string;
          read_by_customer: boolean;
          read_by_agent: boolean;
        };
      };
      inquiries: {
        Row: {
          id: string;
          name: string;
          email: string;
          mobile: string;
          subject: string;
          message: string;
          created_at: string;
        };
        Insert: {
          name: string;
          email: string;
          mobile: string;
          subject: string;
          message: string;
        };
      };
    };
  };
}
