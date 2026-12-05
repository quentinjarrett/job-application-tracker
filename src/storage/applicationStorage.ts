import AsyncStorage from "@react-native-async-storage/async-storage";

import { STATUSES } from "../constants/statuses";
import type { JobApplication } from "../types/application";

const STORAGE_KEY = "job_applications";

/**
 * Checks that stored data has the expected structure.
 */
function isJobApplication(value: unknown): value is JobApplication {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const item = value as Record<string, unknown>;

  const stringFields = [
    "id",
    "company",
    "jobTitle",
    "location",
    "dateApplied",
    "salaryMin",
    "salaryMax",
    "interviewDate",
    "offerAmount",
    "contactEmail",
    "notes",
  ];

  const allStrings = stringFields.every(
    (field) => typeof item[field] === "string",
  );

  return (
    allStrings && STATUSES.includes(item.status as (typeof STATUSES)[number])
  );
}

/**
 * Saves the application array as JSON.
 */
export async function saveApplications(
  applications: JobApplication[],
): Promise<void> {
  try {
    const json = JSON.stringify(applications);

    await AsyncStorage.setItem(STORAGE_KEY, json);
  } catch (error) {
    console.error("Could not save applications:", error);

    throw new Error("Your applications could not be saved. Please try again.");
  }
}

/**
 * Loads applications from AsyncStorage.
 *
 * An empty array is returned when nothing has been saved.
 */
export async function loadApplications(): Promise<JobApplication[]> {
  try {
    const storedData = await AsyncStorage.getItem(STORAGE_KEY);

    if (storedData === null) {
      return [];
    }

    const parsed: unknown = JSON.parse(storedData);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isJobApplication);
  } catch (error) {
    console.error("Could not load applications:", error);

    return [];
  }
}
