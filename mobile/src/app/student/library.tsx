import { RequireStudent } from '@/components/require-student';
import { Body, Card, DemoBadge, ErrorState, Heading, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';

type Library = {
  books: { id: string; title: string; authors?: string | null; copies_available: number; is_demo: boolean }[];
  issues: { id: string; title: string; due_at: string; status: string }[];
};

export default function LibraryScreen() {
  return (
    <RequireStudent>
      <LibraryBody />
    </RequireStudent>
  );
}

function LibraryBody() {
  const library = useApi(() => apiGet<Library>('/api/v1/student/library'), []);
  if (library.loading) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }
  if (library.error || !library.data) {
    return (
      <Screen>
        <ErrorState message={library.error || 'Library could not be loaded.'} onRetry={library.reload} />
      </Screen>
    );
  }
  return (
    <Screen>
      <Title>Library</Title>
      <Heading>Your loans</Heading>
      {library.data.issues.length === 0 ? <Muted>No current loans.</Muted> : null}
      {library.data.issues.map((issue) => (
        <Card key={issue.id}>
          <Body>
            {issue.title} · {issue.status}
          </Body>
        </Card>
      ))}
      <Heading>Catalogue</Heading>
      {library.data.books.map((book) => (
        <Card key={book.id}>
          <Body>{book.title}</Body>
          <Muted>{book.authors}</Muted>
          <DemoBadge show={book.is_demo} />
        </Card>
      ))}
    </Screen>
  );
}
