import { Category } from '@/types';
import { CommandCard } from './CommandCard';

interface CategorySectionProps {
  category: Category;
  exampleText: string;
  practiceText: string;
}

export function CategorySection({ category, exampleText, practiceText }: CategorySectionProps) {
  return (
    <section className="mb-14">
      <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-8 pb-3 border-b border-gray-200/60 tracking-tight relative">
        <span className="relative">{category.category}</span>
        <span className="absolute bottom-0 left-0 w-12 h-0.5 bg-gradient-to-r from-[#2e7eee] to-transparent"></span>
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {category.commands.map((command) => (
          <CommandCard key={command.name} command={command} exampleText={exampleText} practiceText={practiceText} />
        ))}
      </div>
    </section>
  );
}
