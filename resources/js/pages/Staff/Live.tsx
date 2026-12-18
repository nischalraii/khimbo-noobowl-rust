import { StaffPlaceholder, type StaffPlaceholderUser } from '../../components/StaffPlaceholder';

interface Props {
    user: StaffPlaceholderUser;
    roleLabel: string;
}

export default function StaffLive({ user, roleLabel }: Props) {
    return (
        <StaffPlaceholder
            user={user}
            roleLabel={roleLabel}
            eyebrow="Front staff"
            title="Live orders"
            description="The live orders screen will live here."
        />
    );
}
