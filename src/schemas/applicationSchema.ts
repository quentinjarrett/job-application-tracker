import { z } from "zod";
import { STATUSES } from "../constants/statuses";

/**
 * Returns today's date using the local calendar.
 * Format: YYYY-MM-DD
 */
function getToday(): string {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * Checks whether a string is a real calendar date
 * in YYYY-MM-DD format.
 *
 * This rejects dates such as 2026-02-30.
 */
function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

/**
 * Main application form schema.
 */
export const applicationSchema = z
  .object({
    company: z.string().trim().min(1, "Enter the company name"),

    jobTitle: z.string().trim().min(1, "Enter the job title"),

    location: z.string().trim().min(1, "Enter a city or enter Remote"),

    dateApplied: z
      .string()
      .trim()
      .min(1, "Enter the date you applied")
      .refine(
        (value) => value === "" || isValidDateString(value),
        "Enter a real date using YYYY-MM-DD",
      ),

    status: z.enum(STATUSES, {
      error: "Choose an application status",
    }),

    salaryMin: z
      .string()
      .regex(
        /^\d*$/,
        "Enter whole numbers only, without dollar signs or commas",
      ),

    salaryMax: z
      .string()
      .regex(
        /^\d*$/,
        "Enter whole numbers only, without dollar signs or commas",
      ),

    interviewDate: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || isValidDateString(value),
        "Enter a real interview date using YYYY-MM-DD",
      ),

    offerAmount: z.string().regex(/^\d*$/, "Enter a whole-number offer amount"),

    contactEmail: z.union([
      z.email("Enter a valid email address"),
      z.literal(""),
    ]),

    notes: z.string().max(500, "Notes must contain 500 characters or fewer"),
  })

  /**
   * RULE 1:
   * Application date cannot be in the future.
   */
  .refine(
    (data) =>
      !isValidDateString(data.dateApplied) || data.dateApplied <= getToday(),
    {
      message: "Application date cannot be in the future",
      path: ["dateApplied"],
    },
  )

  /**
   * RULE 2:
   * Maximum salary must be at least the minimum salary.
   */
  .refine(
    (data) => {
      if (!data.salaryMin || !data.salaryMax) {
        return true;
      }

      if (!/^\d+$/.test(data.salaryMin) || !/^\d+$/.test(data.salaryMax)) {
        return true;
      }

      return BigInt(data.salaryMax) >= BigInt(data.salaryMin);
    },
    {
      message: "Maximum salary must be at least the minimum salary",
      path: ["salaryMax"],
    },
  )

  /**
   * RULE 3:
   * Interview date is required when status is Interview.
   */
  .refine((data) => data.status !== "Interview" || data.interviewDate !== "", {
    message: "Enter the interview date because your status is Interview",
    path: ["interviewDate"],
  })

  /**
   * RULE 4:
   * Interview date cannot be before application date.
   */
  .refine(
    (data) => {
      if (!data.interviewDate) {
        return true;
      }

      if (
        !isValidDateString(data.interviewDate) ||
        !isValidDateString(data.dateApplied)
      ) {
        return true;
      }

      return data.interviewDate >= data.dateApplied;
    },
    {
      message: "Interview date cannot be before the application date",
      path: ["interviewDate"],
    },
  )

  /**
   * RULE 5:
   * Offer amount is required when status is Offer.
   *
   * Its whole-number requirement is also enforced
   * by the offerAmount field above.
   */
  .refine((data) => data.status !== "Offer" || data.offerAmount !== "", {
    message: "Enter the offer amount because your status is Offer",
    path: ["offerAmount"],
  })

  /**
   * RULE 6:
   * Offer amount must be empty unless status is Offer.
   */
  .refine((data) => data.status === "Offer" || data.offerAmount === "", {
    message: "Clear the offer amount unless the status is Offer",
    path: ["offerAmount"],
  });

export type ApplicationFormData = z.infer<typeof applicationSchema>;
