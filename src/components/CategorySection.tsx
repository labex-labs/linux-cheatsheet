import { Category } from '@/types';
import { CommandCard } from './CommandCard';

interface CategorySectionProps {
  category: Category;
}

export function CategorySection({ category }: CategorySectionProps) {
  return (
    <section className="mb-12">
      <h2 className="text-2xl font-semibold text-gray-900 mb-6 pb-2 border-b border-gray-200 tracking-tight">
        {category.category}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {category.commands.map((command) => (
          <CommandCard key={command.name} command={command} />
        ))}
      </div>
    </section>
  );
}
