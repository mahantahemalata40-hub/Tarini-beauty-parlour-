import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  INITIAL_APPOINTMENTS,
} from '../data/defaults';
import type {
  Appointment,
  AppointmentStatus,
  SalonSettings,
  ServiceItem,
} from '../types';
import { generateBookingId, generateServiceId } from '../utils/salon';

const KEYS = {
  services: 'tarini_salon_services_v3',
  appointments: 'tarini_salon_appointments_v2',
  settings: 'tarini_salon_settings_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function useSalonStore() {
  const [services, setServices] = useState<ServiceItem[]>(() =>
    readStorage<ServiceItem[]>(KEYS.services, DEFAULT_SERVICES)
  );
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    readStorage<Appointment[]>(KEYS.appointments, INITIAL_APPOINTMENTS)
  );
  const [settings, setSettings] = useState<SalonSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage<Partial<SalonSettings>>(KEYS.settings, {}),
  }));

  useEffect(() => {
    writeStorage(KEYS.services, services);
  }, [services]);

  useEffect(() => {
    writeStorage(KEYS.appointments, appointments);
  }, [appointments]);

  useEffect(() => {
    writeStorage(KEYS.settings, settings);
  }, [settings]);

  // Keep open tabs synced
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === KEYS.services && e.newValue) {
        try {
          setServices(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
      if (e.key === KEYS.appointments && e.newValue) {
        try {
          setAppointments(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
      if (e.key === KEYS.settings && e.newValue) {
        try {
          setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(e.newValue) });
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const updateService = useCallback(
    (id: string, patch: Partial<Omit<ServiceItem, 'id'>>) => {
      setServices((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextPrice =
            patch.price !== undefined
              ? Math.max(0, Math.round(Number(patch.price) || 0))
              : item.price;
          return { ...item, ...patch, price: nextPrice };
        })
      );
    },
    []
  );

  const addService = useCallback(
    (input: Omit<ServiceItem, 'id'>) => {
      const idBase = generateServiceId(input.name);
      setServices((prev) => {
        const uniqueId = prev.some((s) => s.id === idBase)
          ? `${idBase}-${Date.now().toString().slice(-4)}`
          : idBase;
        return [
          ...prev,
          {
            ...input,
            id: uniqueId,
            price: Math.max(0, Math.round(Number(input.price) || 0)),
          },
        ];
      });
    },
    []
  );

  const deleteService = useCallback((id: string) => {
    setServices((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const resetDefaultPrices = useCallback(() => {
    setServices(DEFAULT_SERVICES);
  }, []);

  const addAppointment = useCallback(
    (input: Omit<Appointment, 'id' | 'createdAt' | 'status'> & { status?: AppointmentStatus }): Appointment => {
      const created: Appointment = {
        ...input,
        id: generateBookingId(),
        status: input.status ?? 'Pending',
        createdAt: new Date().toISOString(),
      };
      setAppointments((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateAppointmentStatus = useCallback(
    (id: string, status: AppointmentStatus) => {
      setAppointments((prev) =>
        prev.map((appt) => (appt.id === id ? { ...appt, status } : appt))
      );
    },
    []
  );

  const deleteAppointment = useCallback((id: string) => {
    setAppointments((prev) => prev.filter((appt) => appt.id !== id));
  }, []);

  const updateSettings = useCallback((patch: Partial<SalonSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  return {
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
  };
}
