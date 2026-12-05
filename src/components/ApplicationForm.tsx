import { useEffect } from "react";

import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
    type TextInputProps,
} from "react-native";

import {
    Controller,
    useForm,
    useWatch,
    type Control,
    type Resolver,
} from "react-hook-form";

import { useRouter } from "expo-router";

import { zodResolver } from "@hookform/resolvers/zod";

import { applicationSchema } from "../schemas/applicationSchema";

import type { ApplicationFormValues } from "../types/application";

import { STATUSES, STATUS_COLORS, type Status } from "../constants/statuses";

import { useApplications } from "../context/ApplicationContext";

/* =========================================
   FORM TYPES
========================================= */

type FormValues = ApplicationFormValues;

type TextFieldName = Exclude<keyof FormValues, "status">;

/* =========================================
   TEXT FIELD PROPS
========================================= */

interface TextFieldProps {
  control: Control<FormValues>;
  name: TextFieldName;
  label: string;
  placeholder?: string;
  keyboardType?: TextInputProps["keyboardType"];
  multiline?: boolean;
  maxLength?: number;
  autoCapitalize?: TextInputProps["autoCapitalize"];
}

/* =========================================
   REUSABLE TEXT FIELD
========================================= */

function TextField({
  control,
  name,
  label,
  placeholder,
  keyboardType = "default",
  multiline = false,
  maxLength,
  autoCapitalize = "sentences",
}: TextFieldProps) {
  return (
    <Controller<FormValues, TextFieldName>
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const hasError = Boolean(fieldState.error);

        return (
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>{label}</Text>

            <TextInput
              value={field.value ?? ""}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              placeholder={placeholder}
              placeholderTextColor="#9CA3AF"
              keyboardType={keyboardType}
              multiline={multiline}
              maxLength={maxLength}
              autoCapitalize={autoCapitalize}
              style={[
                styles.input,
                multiline && styles.multilineInput,
                hasError && styles.inputError,
              ]}
              accessibilityLabel={label}
              accessibilityHint={fieldState.error?.message}
            />

            {fieldState.error?.message ? (
              <Text style={styles.errorText} accessibilityRole="alert">
                {fieldState.error.message}
              </Text>
            ) : null}
          </View>
        );
      }}
    />
  );
}

/* =========================================
   COMPONENT PROPS
========================================= */

interface Props {
  initialValues: FormValues;
  applicationId?: string;
}

/* =========================================
   MAIN APPLICATION FORM
========================================= */

export default function ApplicationForm({
  initialValues,
  applicationId,
}: Props) {
  const router = useRouter();

  const { addApplication, updateApplication, removeApplication } =
    useApplications();

  /* =========================================
     FORM CONFIGURATION
========================================= */

  const {
    control,
    handleSubmit,
    setValue,
    trigger,
    formState: { isSubmitting, isSubmitted },
  } = useForm<FormValues>({
    resolver: zodResolver(applicationSchema) as unknown as Resolver<FormValues>,

    defaultValues: initialValues,

    mode: "onTouched",

    reValidateMode: "onChange",
  });

  /* =========================================
     WATCH FORM VALUES
========================================= */

  const salaryMin = useWatch({
    control,
    name: "salaryMin",
  });

  const salaryMax = useWatch({
    control,
    name: "salaryMax",
  });

  const dateApplied = useWatch({
    control,
    name: "dateApplied",
  });

  const interviewDate = useWatch({
    control,
    name: "interviewDate",
  });

  const selectedStatus = useWatch({
    control,
    name: "status",
  });

  const offerAmount =
    useWatch({
      control,
      name: "offerAmount",
    }) ?? "";

  /* =========================================
     CROSS-FIELD VALIDATION
========================================= */

  // Rule 2:
  // Revalidate maximum salary when either
  // salary value changes.

  useEffect(() => {
    if (isSubmitted) {
      void trigger("salaryMax");
    }
  }, [salaryMin, salaryMax, isSubmitted, trigger]);

  // Rules 3 and 4:
  // Revalidate the interview date whenever
  // its dependencies change.

  useEffect(() => {
    if (isSubmitted) {
      void trigger("interviewDate");
    }
  }, [dateApplied, interviewDate, selectedStatus, isSubmitted, trigger]);

  // Rules 5 and 6:
  // Revalidate the offer amount whenever
  // the status or offer amount changes.

  useEffect(() => {
    if (isSubmitted) {
      void trigger("offerAmount");
    }
  }, [selectedStatus, offerAmount, isSubmitted, trigger]);

  /* =========================================
     CHANGE STATUS
========================================= */

  function changeStatus(status: Status) {
    setValue("status", status, {
      shouldDirty: true,
      shouldValidate: true,
    });

    void trigger(["interviewDate", "offerAmount"]);

    // Do not automatically clear offerAmount.
    // This allows validation Rule 6 to work.
  }

  /* =========================================
     SAVE APPLICATION
========================================= */

  async function onSubmit(data: FormValues): Promise<void> {
    try {
      if (applicationId) {
        await updateApplication(applicationId, data);
      } else {
        await addApplication(data);
      }

      Alert.alert(
        "Success",
        applicationId
          ? "Your application has been updated."
          : "Your application has been saved.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ],
      );
    } catch (error: unknown) {
      Alert.alert(
        "Save failed",
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    }
  }

  /* =========================================
     DELETE APPLICATION
========================================= */

  function confirmDelete(): void {
    if (!applicationId) {
      return;
    }

    Alert.alert("Delete application?", "This cannot be undone.", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await removeApplication(applicationId);

            router.back();
          } catch {
            Alert.alert(
              "Delete failed",
              "The application could not be deleted. Please try again.",
            );
          }
        },
      },
    ]);
  }

  /* =========================================
     FORM USER INTERFACE
========================================= */

  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={90}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* HEADING */}

        <Text style={styles.heading}>
          {applicationId ? "Edit Application" : "New Application"}
        </Text>

        <Text style={styles.description}>
          Enter the details of the job you applied for.
        </Text>

        {/* COMPANY */}

        <TextField
          control={control}
          name="company"
          label="Company *"
          placeholder="Example: Microsoft"
        />

        {/* JOB TITLE */}

        <TextField
          control={control}
          name="jobTitle"
          label="Job Title *"
          placeholder="Example: Software Developer"
        />

        {/* LOCATION */}

        <TextField
          control={control}
          name="location"
          label="Location *"
          placeholder="Example: Calgary or Remote"
        />

        {/* DATE APPLIED */}

        <TextField
          control={control}
          name="dateApplied"
          label="Date Applied *"
          placeholder="YYYY-MM-DD"
        />

        {/* APPLICATION STATUS */}

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Application Status *</Text>

          <Controller<FormValues, "status">
            control={control}
            name="status"
            render={({ fieldState }) => (
              <>
                <View style={styles.statusContainer}>
                  {STATUSES.map((status) => {
                    const selected = selectedStatus === status;

                    const colors = STATUS_COLORS[status];

                    return (
                      <Pressable
                        key={status}
                        onPress={() => changeStatus(status)}
                        accessibilityRole="button"
                        accessibilityState={{
                          selected,
                        }}
                        style={[
                          styles.statusButton,
                          selected
                            ? {
                                backgroundColor: colors.background,
                                borderColor: colors.text,
                              }
                            : styles.statusButtonUnselected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusButtonText,
                            {
                              color: selected ? colors.text : "#4B5563",
                            },
                          ]}
                        >
                          {status}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {fieldState.error?.message ? (
                  <Text style={styles.errorText}>
                    {fieldState.error.message}
                  </Text>
                ) : null}
              </>
            )}
          />
        </View>

        {/* MINIMUM SALARY */}

        <TextField
          control={control}
          name="salaryMin"
          label="Minimum Salary (Optional)"
          placeholder="Example: 50000"
          keyboardType="number-pad"
        />

        {/* MAXIMUM SALARY */}

        <TextField
          control={control}
          name="salaryMax"
          label="Maximum Salary (Optional)"
          placeholder="Example: 70000"
          keyboardType="number-pad"
        />

        {/* INTERVIEW DATE */}

        {selectedStatus === "Interview" ? (
          <TextField
            control={control}
            name="interviewDate"
            label="Interview Date *"
            placeholder="YYYY-MM-DD"
          />
        ) : null}

        {/* OFFER AMOUNT */}

        {selectedStatus === "Offer" || offerAmount !== "" ? (
          <TextField
            control={control}
            name="offerAmount"
            label={
              selectedStatus === "Offer"
                ? "Offer Amount *"
                : "Offer Amount (clear for non-Offer statuses)"
            }
            placeholder="Example: 65000"
            keyboardType="number-pad"
          />
        ) : null}

        {/* CONTACT EMAIL */}

        <TextField
          control={control}
          name="contactEmail"
          label="Contact Email (Optional)"
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {/* NOTES */}

        <TextField
          control={control}
          name="notes"
          label="Notes (Optional)"
          placeholder="Enter additional information about this job..."
          multiline
          maxLength={500}
        />

        {/* SAVE BUTTON */}

        <Pressable
          disabled={isSubmitting}
          onPress={() => {
            void handleSubmit(onSubmit)();
          }}
          style={({ pressed }) => [
            styles.saveButton,
            pressed && styles.buttonPressed,
            isSubmitting && styles.disabledButton,
          ]}
        >
          <Text style={styles.saveButtonText}>
            {isSubmitting
              ? "Saving..."
              : applicationId
                ? "Save Changes"
                : "Save Application"}
          </Text>
        </Pressable>

        {/* DELETE BUTTON */}

        {applicationId ? (
          <Pressable
            disabled={isSubmitting}
            onPress={confirmDelete}
            style={({ pressed }) => [
              styles.deleteButton,
              pressed && styles.buttonPressed,
              isSubmitting && styles.disabledButton,
            ]}
          >
            <Text style={styles.deleteButtonText}>Delete Application</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* =========================================
   STYLES
========================================= */

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },

  container: {
    padding: 20,
    paddingBottom: 50,
  },

  heading: {
    fontSize: 26,
    fontWeight: "900",
    color: "#111827",
    marginBottom: 7,
  },

  description: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 25,
  },

  fieldContainer: {
    marginBottom: 19,
  },

  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#374151",
    marginBottom: 8,
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: "#111827",
  },

  multilineInput: {
    minHeight: 110,
    textAlignVertical: "top",
  },

  inputError: {
    borderColor: "#DC2626",
    borderWidth: 2,
  },

  errorText: {
    color: "#B91C1C",
    fontSize: 12,
    marginTop: 6,
    fontWeight: "600",
  },

  statusContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },

  statusButton: {
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
  },

  statusButtonUnselected: {
    backgroundColor: "#FFFFFF",
    borderColor: "#D1D5DB",
  },

  statusButtonText: {
    fontSize: 12,
    fontWeight: "700",
  },

  saveButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },

  deleteButton: {
    backgroundColor: "#FEE2E2",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 13,
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },

  deleteButtonText: {
    color: "#B91C1C",
    fontWeight: "800",
    fontSize: 15,
  },

  buttonPressed: {
    opacity: 0.75,
  },

  disabledButton: {
    opacity: 0.55,
  },
});
