export type StaffRole = 'admin' | 'front' | 'kitchen';

export interface SharedStaffUser {
    name: string;
    role: StaffRole;
}

export interface SharedProps {
    [key: string]: unknown;
    auth: {
        user: SharedStaffUser | null;
    };
}
