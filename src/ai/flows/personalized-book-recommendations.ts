'use server';

/**
 * @fileOverview Provides personalized book recommendations based on user profile information.
 *
 * - getPersonalizedBookRecommendations - A function that returns personalized book recommendations.
 * - PersonalizedBookRecommendationsInput - The input type for the getPersonalizedBookRecommendations function.
 * - PersonalizedBookRecommendationsOutput - The return type for the getPersonalizedBookRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedBookRecommendationsInputSchema = z.object({
  interests: z.string().describe('The user\u2019s interests.'),
  preferredGenres: z.string().describe('The user\u2019s preferred genres.'),
  favoriteAuthors: z.string().describe('The user\u2019s favorite authors.'),
});
export type PersonalizedBookRecommendationsInput = z.infer<
  typeof PersonalizedBookRecommendationsInputSchema
>;

const PersonalizedBookRecommendationsOutputSchema = z.object({
  recommendations: z
    .array(z.string())
    .describe('A list of personalized book recommendations.'),
});
export type PersonalizedBookRecommendationsOutput = z.infer<
  typeof PersonalizedBookRecommendationsOutputSchema
>;

export async function getPersonalizedBookRecommendations(
  input: PersonalizedBookRecommendationsInput
): Promise<PersonalizedBookRecommendationsOutput> {
  return personalizedBookRecommendationsFlow(input);
}

const personalizedBookRecommendationsPrompt = ai.definePrompt({
  name: 'personalizedBookRecommendationsPrompt',
  input: {schema: PersonalizedBookRecommendationsInputSchema},
  output: {schema: PersonalizedBookRecommendationsOutputSchema},
  prompt: `You are a book recommendation expert. Based on the user's interests, preferred genres, and favorite authors, provide a list of personalized book recommendations.

User Interests: {{{interests}}}
Preferred Genres: {{{preferredGenres}}}
Favorite Authors: {{{favoriteAuthors}}}

Recommendations:`,
});

const personalizedBookRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedBookRecommendationsFlow',
    inputSchema: PersonalizedBookRecommendationsInputSchema,
    outputSchema: PersonalizedBookRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await personalizedBookRecommendationsPrompt(input);
    return output!;
  }
);
