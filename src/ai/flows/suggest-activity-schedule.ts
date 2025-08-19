'use server';

/**
 * @fileOverview A flow to suggest optimal times and dates for church activities based on historical data and community feedback.
 *
 * - suggestActivitySchedule - A function that handles the activity scheduling suggestion process.
 * - SuggestActivityScheduleInput - The input type for the suggestActivitySchedule function.
 * - SuggestActivityScheduleOutput - The return type for the suggestActivitySchedule function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestActivityScheduleInputSchema = z.object({
  activityType: z
    .string()
    .describe('The type of activity to schedule (e.g., Sunday service, bible study, youth group).'),
  historicalAttendanceData: z
    .string()
    .describe('Historical attendance data for similar activities, in JSON format.'),
  communityFeedback: z
    .string()
    .describe('Community feedback regarding preferred days and times, in JSON format.'),
  datePreferences: z
    .string()
    .optional()
    .describe(
      'Any specific date constraints the activity must be on. Expected format: YYYY-MM-DD'
    ),
});
export type SuggestActivityScheduleInput = z.infer<typeof SuggestActivityScheduleInputSchema>;

const SuggestActivityScheduleOutputSchema = z.object({
  suggestedSchedule: z
    .string()
    .describe('The suggested date and time for the activity, taking into account historical data and community feedback.'),
  rationale: z
    .string()
    .describe('The rationale behind the suggested schedule, explaining how the historical data and community feedback were considered.'),
});
export type SuggestActivityScheduleOutput = z.infer<typeof SuggestActivityScheduleOutputSchema>;

export async function suggestActivitySchedule(
  input: SuggestActivityScheduleInput
): Promise<SuggestActivityScheduleOutput> {
  return suggestActivityScheduleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestActivitySchedulePrompt',
  input: {schema: SuggestActivityScheduleInputSchema},
  output: {schema: SuggestActivityScheduleOutputSchema},
  prompt: `You are an AI assistant helping a church administrator schedule activities.

  Based on the following historical attendance data, community feedback, and any date constraints, suggest the optimal time and date for the activity. Provide a rationale for your suggestion.

  Historical Attendance Data: {{{historicalAttendanceData}}}
  Community Feedback: {{{communityFeedback}}}
  Date Constraint: {{{datePreferences}}}

  Activity Type: {{{activityType}}}

  Consider maximizing attendance and engagement when making your suggestion. 
  In your rationale, clearly explain how the historical data and community feedback influenced your decision.
  Ensure that the rationale is concise and easy to understand for a church administrator.
  If no date constraint is given, give the best day for scheduling.
  Do not assume any information - use the input to generate output.
  Include date in YYYY-MM-DD format, and time in HH:MM format. For instance, 2024-01-01 14:00.
`,
});

const suggestActivityScheduleFlow = ai.defineFlow(
  {
    name: 'suggestActivityScheduleFlow',
    inputSchema: SuggestActivityScheduleInputSchema,
    outputSchema: SuggestActivityScheduleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
