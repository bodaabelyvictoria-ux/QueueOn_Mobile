import { getDistricts, getServices, getServicePrices } from '@/app/actions/catalogs';
import { NewRequestForm } from './NewRequestForm';

export default async function NewRequestPage() {
  const [districts, services, servicePrices] = await Promise.all([
    getDistricts(),
    getServices(),
    getServicePrices(),
  ]);

  return (
    <NewRequestForm
      districts={districts || []}
      services={services || []}
      servicePrices={servicePrices || []}
    />
  );
}