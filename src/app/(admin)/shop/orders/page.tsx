'use client';

import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { OrdersTable } from '@/features/shop/components/OrdersTable';

export default function ShopOrdersPage() {
  return (
    <>
      <PageHeader
        title="Boutique — Commandes"
        subtitle="Suivi et gestion des commandes des membres"
      />
      <SectionCard title="Liste des commandes" noPadding>
        <OrdersTable />
      </SectionCard>
    </>
  );
}
