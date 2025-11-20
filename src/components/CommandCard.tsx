import { Command } from '@/types';

interface CommandCardProps {
  command: Command;
  exampleText: string;
  practiceText: string;
}

export function CommandCard({ command, exampleText, practiceText }: CommandCardProps) {
  return (
    <article className="border border-gray-200/60 rounded-xl p-5 hover:shadow-xl hover:shadow-blue-100/30 transition-all duration-300 bg-white/90 backdrop-blur-sm hover:border-[#2e7eee]/40 hover:-translate-y-1 group">
      <a
        href={command.link}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
        aria-label={`${command.name} - ${command.description}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-gray-900 mb-3 font-mono group-hover:text-[#2e7eee] transition-colors tracking-tight">
              {command.name}
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed tracking-normal">
              {command.description}
            </p>
          </div>
          <div className="flex-shrink-0 flex flex-col items-end gap-1.5">
            <span className="text-xs text-gray-500 font-medium whitespace-nowrap">
              {practiceText}
            </span>
            <div className="text-[#2e7eee]/70 group-hover:text-[#2e7eee] transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </div>
          </div>
        </div>
      </a>
      {command.example && command.example.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200/60 space-y-3">
          {command.example.map((ex, index) => (
            <div key={index} className="space-y-1.5">
              <div className="text-xs font-medium text-gray-500">
                {exampleText} {index + 1}
              </div>
              <pre className="bg-gray-50 rounded-lg p-3 overflow-x-auto text-xs font-mono text-gray-800 leading-relaxed">
                <code>{ex}</code>
              </pre>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
