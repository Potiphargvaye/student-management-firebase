import { z } from "zod";

export const leaveSchema = z
  .object({
    type: z.enum(["Sick Leave", "Personal Leave", "Emergency Leave"], {
      error: "Please select a leave type",
    }),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    reason: z.string().min(10, "Please provide a reason (at least 10 characters)"),
  })
  .refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  });

export type LeaveFormValues = z.infer<typeof leaveSchema>;

export const addStudentSchema = z.object({
  name: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
});

export type AddStudentFormValues = z.infer<typeof addStudentSchema>;

export const attendanceSchema = z.object({
  studentId: z.string().min(1, "Please select a student"),
  date: z.string().min(1, "Date is required"),
  status: z.enum(["present", "absent"], {
    error: "Please select a status",
  }),
});

export type AttendanceFormValues = z.infer<typeof attendanceSchema>;
