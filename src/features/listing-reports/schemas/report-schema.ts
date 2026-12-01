import { z } from "zod";
import type { SendReportInput } from "@/lib/api/types";
import {
  NOTE_INVALID,
  NOTE_REQUIRED,
  REASON_ORDER,
  REASON_REQUIRED,
  noteTooLong,
} from "../texts";

/** The longest note the backend takes, in Unicode characters (api-for-frontend.md, 6.44). */
export const NOTE_MAX = 500;

/**
 * How long a note is, as the backend counts it: Unicode characters of the text with its ends
 * trimmed. `Array.from` walks code points, so one emoji is one character (the rule of
 * `commentLength` in the reviews).
 */
export const noteLength = (note: string): number =>
  Array.from(note.trim()).length;

// No reason is chosen at the start, so the form holds an empty string until a row is picked. The
// second step turns the empty string into the "choose a reason" message.
const reasonField = z
  .enum(["", ...REASON_ORDER])
  .pipe(z.enum(REASON_ORDER, REASON_REQUIRED));

/**
 * The report form (spec 0028, AC-4). `note` may be empty, except for the reason `other`. It is at
 * most `NOTE_MAX` characters and holds no NUL character. The backend is the real validator; this
 * stops what is certain to fail, because every call counts toward the limit of 10 an hour, even a
 * rejected one.
 */
export const reportSchema = z
  .object({
    reason: reasonField,
    note: z
      .string()
      .refine((note) => noteLength(note) <= NOTE_MAX, noteTooLong(NOTE_MAX))
      .refine((note) => !note.includes("\u0000"), NOTE_INVALID),
  })
  .check((context) => {
    const { reason, note } = context.value;
    if (reason === "other" && note.trim() === "") {
      context.issues.push({
        code: "custom",
        input: note,
        path: ["note"],
        message: NOTE_REQUIRED,
      });
    }
  });

/** What the form holds while the person types: `reason` is an empty string until one is chosen. */
export type ReportInput = z.input<typeof reportSchema>;

/** What the submit handler gets once a reason is chosen. */
export type ReportValues = z.output<typeof reportSchema>;

/** What an empty dialog starts with. Every opening starts empty. */
export const EMPTY_REPORT: ReportInput = { reason: "", note: "" };

/**
 * The body of `POST /listings/:id/reports`: the reason and, only when there is text, the trimmed
 * note. An empty note is left out, because the backend refuses an empty string.
 */
export function toSendInput({ reason, note }: ReportValues): SendReportInput {
  const trimmed = note.trim();
  return trimmed === "" ? { reason } : { reason, note: trimmed };
}
