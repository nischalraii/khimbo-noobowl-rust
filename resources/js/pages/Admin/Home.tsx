import { StaffPlaceholder, type StaffPlaceholderUser } from '../../components/StaffPlaceholder';

interface Props {
    user: StaffPlaceholderUser;
    roleLabel: string;
}

export default function AdminHome({ user, roleLabel }: Props) {
    return (
        <StaffPlaceholder
            user={user}
            roleLabel={roleLabel}
            eyebrow="Owner / Admin"
            title="Admin home"
            description="Today's dashboard and admin tools will live here."
        />
    );
}
