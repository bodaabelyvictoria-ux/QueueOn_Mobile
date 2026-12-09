import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  getAdminDistricts,
  getAdminServices,
  getAdminQueueRanges,
  getAdminServicePrices
} from '@/app/actions/catalogs';
import { DistrictsTab } from './tabs/DistrictsTab';
import { ServicesTab } from './tabs/ServicesTab';
import { QueueRangesTab } from './tabs/QueueRangesTab';
import { ServicePricesTab } from './tabs/ServicePricesTab';

export default async function AdminSettingsPage() {
  // Cargamos toda la metadata maestra de forma paralela
  const [districts, services, queueRanges, servicePrices] = await Promise.all([
    getAdminDistricts(),
    getAdminServices(),
    getAdminQueueRanges(),
    getAdminServicePrices()
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Configuraciones del Sistema</h1>
        <p className="text-muted-foreground mt-1 text-slate-500">
          Administra los catálogos base: Distritos, Servicios, Rangos de Cola y Matriz de Precios.
        </p>
      </div>

      <Tabs defaultValue="districts" className="w-full">
        <div className="w-full overflow-x-auto pb-2 mb-4 snap-x [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <TabsList className="flex w-max min-w-full justify-start">
            <TabsTrigger value="districts" className="snap-start">Distritos</TabsTrigger>
            <TabsTrigger value="services" className="snap-start">Servicios</TabsTrigger>
            <TabsTrigger value="ranges" className="snap-start">Rangos de Cola</TabsTrigger>
            <TabsTrigger value="prices" className="snap-start mr-4">Matriz de Precios</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="districts" className="mt-0 border-none p-0">
          <DistrictsTab data={districts || []} />
        </TabsContent>

        <TabsContent value="services" className="mt-0 border-none p-0">
          <ServicesTab data={services || []} />
        </TabsContent>

        <TabsContent value="ranges" className="mt-0 border-none p-0">
          <QueueRangesTab data={queueRanges || []} />
        </TabsContent>

        <TabsContent value="prices" className="mt-0 border-none p-0">
          <ServicePricesTab 
            data={servicePrices || []} 
            districts={districts || []} 
            services={services || []} 
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
