import AppLayout from '@/components/AppLayout';
import LibraryList from '@/components/library/LibraryList';

export default function LibraryPage() {
  return (
    <AppLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-8 font-headline text-4xl font-bold">My Library</h1>
        <LibraryList />
      </div>
    </AppLayout>
  );
}
