import AppLayout from '@/components/AppLayout';
import SearchInterface from '@/components/search/SearchInterface';

export default function SearchPage() {
  return (
    <AppLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-8 font-headline text-4xl font-bold">Search Books</h1>
        <SearchInterface />
      </div>
    </AppLayout>
  );
}
