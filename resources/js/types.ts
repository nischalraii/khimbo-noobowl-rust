export type StaffRole = 'admin' | 'front' | 'kitchen';

export interface SharedStaffUser {
    name: string;
    role: StaffRole;
}

export interface SharedCafe {
    name: string;
    logoUrl: string | null;
    pan: string | null;
    address: string | null;
    phone: string | null;
    email: string | null;
    instagram: string | null;
    tiktok: string | null;
    facebook: string | null;
}

export interface DayHours {
    open: string;
    close: string;
    closed: boolean;
}

export interface OpeningHours {
    days: DayHours[];
}

export interface SharedProps {
    [key: string]: unknown;
    auth: {
        user: SharedStaffUser | null;
    };
    cafe: SharedCafe;
    open_now: boolean;
}
