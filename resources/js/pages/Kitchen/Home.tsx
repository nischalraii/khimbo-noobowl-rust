import { StaffPlaceholder, type StaffPlaceholderUser } from '../../components/StaffPlaceholder';

interface Props {
    user: StaffPlaceholderUser;
    roleLabel: string;
}

export default function KitchenHome({ user, roleLabel }: Props) {
    return (
        <StaffPlaceholder
            user={user}
            roleLabel={roleLabel}
            eyebrow="Kitchen staff"
            title="Kitchen"
            description="Accepted order tickets will appear here."
        />
    );
}
