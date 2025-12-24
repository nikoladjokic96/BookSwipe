'use client';

import { useBookContext } from '@/context/BookContext';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '../ui/checkbox';
import { toast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../ui/card';
import type { UserProfile } from '@/lib/types';
import { useEffect } from 'react';
import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';

const profileFormSchema = z.object({
  name: z.string().min(2, {
    message: 'Name must be at least 2 characters.',
  }),
  age: z.coerce.number().min(13, {
    message: 'You must be at least 13 years old.',
  }),
  favoriteAuthors: z.string().optional(),
  interests: z.string().min(10, {
    message: 'Please describe your interests in at least 10 characters.',
  }),
  preferredGenres: z
    .array(z.string())
    .refine((value) => value.some((item) => item), {
      message: 'You have to select at least one genre.',
    }),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function ProfileForm() {
  const { profile, setProfile, allGenres, isLoading } = useBookContext();
  const { user } = useUser();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: '',
      age: 18,
      favoriteAuthors: '',
      interests: '',
      preferredGenres: [],
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        name: profile.name || user?.displayName || '',
        age: profile.age || 18,
        favoriteAuthors: profile.favoriteAuthors || '',
        interests: profile.interests || '',
        preferredGenres: profile.preferredGenres || [],
      });
    } else if (user) {
        form.reset({
            ...form.getValues(),
            name: user.displayName || '',
        });
    }
  }, [profile, user, form.reset]);

  function onSubmit(data: ProfileFormValues) {
    setProfile(data as UserProfile);
    toast({
      title: 'Profile Updated',
      description: 'Your recommendations will be updated.',
    });
  }

  if (isLoading) {
    return (
      <div className="flex h-64 w-full items-center justify-center">
        <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your Name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="Your Age" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="favoriteAuthors"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Favorite Authors</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., J.R.R. Tolkien, Jane Austen"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Separate authors by commas.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="interests"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Interests & Hobbies</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell us about what you love. e.g., 'I enjoy hiking, history documentaries, and sci-fi movies.'"
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="preferredGenres"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel>Preferred Genres</FormLabel>
                    <FormDescription>
                      Select the genres you enjoy the most.
                    </FormDescription>
                  </div>
                  <div className="flex flex-wrap gap-4">
                    {allGenres.map((item) => (
                      <FormField
                        key={item}
                        control={form.control}
                        name="preferredGenres"
                        render={({ field }) => {
                          const isChecked = field.value?.includes(item);
                          const checkboxId = `genre-${item.replace(/\s+/g, '-')}`;
                          return (
                            <FormItem
                              key={item}
                              className="flex-shrink-0"
                            >
                              <FormControl>
                                <div>
                                  <Checkbox
                                    id={checkboxId}
                                    className="sr-only"
                                    checked={isChecked}
                                    onCheckedChange={(checked) => {
                                      const currentValue = field.value || [];
                                      if (checked) {
                                        field.onChange([
                                          ...currentValue,
                                          item,
                                        ]);
                                      } else {
                                        field.onChange(
                                          currentValue.filter(
                                            (value) => value !== item
                                          )
                                        );
                                      }
                                    }}
                                  />
                                  <FormLabel
                                    htmlFor={checkboxId}
                                    className={cn(
                                      'cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                                      isChecked
                                        ? 'border-primary bg-primary text-primary-foreground'
                                        : 'border-border bg-transparent hover:bg-accent hover:text-accent-foreground'
                                    )}
                                  >
                                    {item}
                                  </FormLabel>
                                </div>
                              </FormControl>
                            </FormItem>
                          );
                        }}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit">Update Profile</Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
