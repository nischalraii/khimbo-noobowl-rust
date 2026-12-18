export function formatRs(value: number): string {
    return `Rs ${Math.trunc(value).toLocaleString('en-US')}`;
}
