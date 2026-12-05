import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

import type {
    ApplicationFormValues,
    JobApplication,
} from "../types/application";

import {
    loadApplications,
    saveApplications,
} from "../storage/applicationStorage";

interface ApplicationContextType {
  applications: JobApplication[];
  isLoading: boolean;

  addApplication: (data: ApplicationFormValues) => Promise<JobApplication>;

  updateApplication: (id: string, data: ApplicationFormValues) => Promise<void>;

  removeApplication: (id: string) => Promise<void>;
}

const ApplicationContext = createContext<ApplicationContextType | undefined>(
  undefined,
);

interface ProviderProps {
  children: React.ReactNode;
}

export function ApplicationProvider({ children }: ProviderProps) {
  const [applications, setApplications] = useState<JobApplication[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  /**
   * Load stored applications when the app starts.
   */
  useEffect(() => {
    let isMounted = true;

    async function loadSavedData() {
      try {
        const savedApplications = await loadApplications();

        if (isMounted) {
          setApplications(savedApplications);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadSavedData();

    return () => {
      isMounted = false;
    };
  }, []);

  /**
   * Add a new application.
   */
  const addApplication = useCallback(
    async (data: ApplicationFormValues) => {
      const newApplication: JobApplication = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        ...data,
      };

      const updatedApplications = [...applications, newApplication];

      await saveApplications(updatedApplications);

      setApplications(updatedApplications);

      return newApplication;
    },
    [applications],
  );

  /**
   * Update an existing application.
   *
   * The original ID is preserved.
   */
  const updateApplication = useCallback(
    async (id: string, data: ApplicationFormValues) => {
      const existing = applications.find(
        (application) => application.id === id,
      );

      if (!existing) {
        throw new Error("This application could not be found.");
      }

      const updatedApplications = applications.map((application) =>
        application.id === id
          ? {
              ...data,
              id: application.id,
            }
          : application,
      );

      await saveApplications(updatedApplications);

      setApplications(updatedApplications);
    },
    [applications],
  );

  /**
   * Delete an application.
   */
  const removeApplication = useCallback(
    async (id: string) => {
      const updatedApplications = applications.filter(
        (application) => application.id !== id,
      );

      await saveApplications(updatedApplications);

      setApplications(updatedApplications);
    },
    [applications],
  );

  const contextValue = useMemo(
    () => ({
      applications,
      isLoading,
      addApplication,
      updateApplication,
      removeApplication,
    }),
    [
      applications,
      isLoading,
      addApplication,
      updateApplication,
      removeApplication,
    ],
  );

  return (
    <ApplicationContext.Provider value={contextValue}>
      {children}
    </ApplicationContext.Provider>
  );
}

/**
 * Custom hook for accessing the context.
 */
export function useApplications() {
  const context = useContext(ApplicationContext);

  if (!context) {
    throw new Error("useApplications must be used inside ApplicationProvider");
  }

  return context;
}
