import { RequireStudent } from '@/components/require-student';
import { Body, Card, DemoBadge, EmptyState, ErrorState, LoadingState, Muted, Screen, Title } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { apiGet } from '@/lib/api';
import { formatDay } from '@/lib/format';

type Invoice = {
  id: string;
  invoice_number: string;
  total_amount: string;
  amount_paid: string;
  due_date: string;
  status: string;
  is_demo: boolean;
};

export default function FeesScreen() {
  return (
    <RequireStudent>
      <FeesBody />
    </RequireStudent>
  );
}

function FeesBody() {
  const fees = useApi(() => apiGet<Invoice[]>('/api/v1/student/fees'), []);
  return (
    <Screen>
      <Title>Fees</Title>
      <Muted>Amounts shown are DEMO figures for development. Official fees will be published by the institute.</Muted>
      {fees.loading ? <LoadingState /> : null}
      {fees.error ? <ErrorState message={fees.error} onRetry={fees.reload} /> : null}
      {!fees.loading && (fees.data ?? []).length === 0 ? <EmptyState message="No fee invoices are listed yet." /> : null}
      {(fees.data ?? []).map((item) => (
        <Card key={item.id}>
          <Body>
            {item.invoice_number} · {item.total_amount} · {item.status}
          </Body>
          <Muted>
            Paid {item.amount_paid} · due {formatDay(item.due_date)}
          </Muted>
          <DemoBadge show={item.is_demo} />
        </Card>
      ))}
    </Screen>
  );
}
