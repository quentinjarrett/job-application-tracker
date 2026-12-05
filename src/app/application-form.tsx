import { useMemo } from "react";

import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

import { Stack, useLocalSearchParams, useRouter } from "expo-router";

import { SafeAreaView } from "react-native-safe-area-context";

import ApplicationForm from "../components/ApplicationForm";

import { useApplications } from "../context/ApplicationContext";

import type { ApplicationFormValues } from "../types/application";

/**
 * Default values for a new application.
 */
const EMPTY_FORM_VALUES: ApplicationFormValues = {
  company: "",
  jobTitle: "",
  location: "",
  dateApplied: "",
  status: "Applied",
  salaryMin: "",
  salaryMax: "",
  interviewDate: "",
  offerAmount: "",
  contactEmail: "",
  notes: "",
};

export default function ApplicationFormScreen() {
  const router = useRouter();

  const { id } = useLocalSearchParams<{
    id?: string;
  }>();

  const { applications, isLoading } = useApplications();

  /**
   * Find the application being edited.
   */
  const existingApplication = applications.find(
    (application) => application.id === id,
  );

  /**
   * Prepare existing values for the form.
   *
   * useMemo keeps the initial values stable.
   */
  const initialValues = useMemo<ApplicationFormValues>(() => {
    if (!existingApplication) {
      return { ...EMPTY_FORM_VALUES };
    }

    return {
      company: existingApplication.company,
      jobTitle: existingApplication.jobTitle,
      location: existingApplication.location,
      dateApplied: existingApplication.dateApplied,
      status: existingApplication.status,
      salaryMin: existingApplication.salaryMin,
      salaryMax: existingApplication.salaryMax,
      interviewDate: existingApplication.interviewDate,
      offerAmount: existingApplication.offerAmount,
      contactEmail: existingApplication.contactEmail,
      notes: existingApplication.notes,
    };
  }, [existingApplication]);

  /**
   * Wait for stored applications to finish loading.
   */
  if (isLoading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />

        <Text style={styles.message}>Loading application...</Text>
      </SafeAreaView>
    );
  }

  /**
   * An ID was supplied but no matching application exists.
   */
  if (id && !existingApplication) {
    return (
      <SafeAreaView style={styles.center}>
        <Stack.Screen options={{ title: "Application Not Found" }} />

        <Text style={styles.notFoundTitle}>Application not found</Text>

        <Text style={styles.message}>
          This application may have already been deleted.
        </Text>

        <Pressable
          onPress={() => router.replace("/")}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>Return to Applications</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: id ? "Edit Application" : "New Application",
        }}
      />

      <ApplicationForm
        key={id ?? "new-application"}
        applicationId={id}
        initialValues={initialValues}
      />
    </>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },

  message: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 10,
  },

  notFoundTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
  },

  backButton: {
    backgroundColor: "#2563EB",
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 13,
    marginTop: 20,
  },

  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
