/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import AdminDashboard from './components/AdminDashboard';
import BookingSection from './components/BookingSection';
import Header from './components/Header';
import Hero from './components/Hero';
import HoursAndFooter from './components/HoursAndFooter';
import MobileBottomBar from './components/MobileBottomBar';
import ServicesSection from './components/ServicesSection';
import { useSalonStore } from './store/useSalonStore';
import type { ActiveView } from './types';

export default function App() {
  const {
    services,
    appointments,
    settings,
    updateService,
    addService,
    deleteService,
    resetDefaultPrices,
    addAppointment,
    updateAppointmentStatus,
    deleteAppointment,
    updateSettings,
  } = useSalonStore();

  const [activeView, setActiveView] = useState<ActiveView>('storefront');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);

  const activeServicesCount = useMemo(
    () => services.filter((s) => s.available).length,
    [services]
  );

  const selectedTotal = useMemo(
    () =>
      services
        .filter((s) => s.available && selectedServiceIds.includes(s.id))
        .reduce((sum, s) => sum + s.price, 0),
    [services, selectedServiceIds]
  );

  const selectedValidCount = useMemo(
    () =>
      services.filter((s) => s.available && selectedServiceIds.includes(s.id))
        .length,
    [services, selectedServiceIds]
  );

  const handleToggleService = (serviceId: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const scrollToSection = (id: string) => {
    if (activeView !== 'storefront') {
      setActiveView('storefront');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleQuickBookService = (serviceId: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId) ? prev : [...prev, serviceId]
    );
    scrollToSection('booking');
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Header
        salonName={settings.name}
        activeView={activeView}
        onNavigateView={setActiveView}
        onBookClick={() => scrollToSection('booking')}
      />

      {activeView === 'admin' ? (
        <main className="pb-12">
          <AdminDashboard
            services={services}
            appointments={appointments}
            settings={settings}
            onUpdateService={updateService}
            onAddService={addService}
            onDeleteService={deleteService}
            onResetDefaultPrices={resetDefaultPrices}
            onAddAppointment={addAppointment}
            onUpdateAppointmentStatus={updateAppointmentStatus}
            onDeleteAppointment={deleteAppointment}
            onUpdateSettings={updateSettings}
            onExitAdmin={() => {
              setActiveView('storefront');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </main>
      ) : (
        <main>
          <Hero
            settings={settings}
            serviceCount={activeServicesCount}
            onBookNow={() => scrollToSection('booking')}
            onExploreServices={() => scrollToSection('services')}
          />

          <ServicesSection
            services={services}
            selectedServiceIds={selectedServiceIds}
            onToggleService={handleToggleService}
            onQuickBookService={handleQuickBookService}
          />

          <BookingSection
            services={services}
            selectedServiceIds={selectedServiceIds}
            settings={settings}
            onToggleService={handleToggleService}
            onCreateAppointment={addAppointment}
            onClearSelectedServices={() => setSelectedServiceIds([])}
          />

          <HoursAndFooter
            settings={settings}
            onOpenAdmin={() => setActiveView('admin')}
          />

          <MobileBottomBar
            settings={settings}
            selectedCount={selectedValidCount}
            selectedTotal={selectedTotal}
            onBookClick={() => scrollToSection('booking')}
          />
        </main>
      )}
    </div>
  );
}
