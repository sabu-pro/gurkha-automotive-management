import Link from 'next/link';

export function ArchiveFilter({
  base,
  includeArchived,
}: {
  base: string;
  includeArchived: boolean;
}) {
  return (
    <nav aria-label="Archive filter">
      <Link href={base} aria-current={!includeArchived ? 'page' : undefined}>
        {!includeArchived ? <strong>Active only</strong> : 'Active only'}
      </Link>
      {' · '}
      <Link href={`${base}?archived=1`} aria-current={includeArchived ? 'page' : undefined}>
        {includeArchived ? <strong>Include archived</strong> : 'Include archived'}
      </Link>
    </nav>
  );
}
