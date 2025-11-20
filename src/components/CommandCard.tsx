import { Command } from '@/types';

interface CommandCardProps {
  command: Command;
}

export function CommandCard({ command }: CommandCardProps) {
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
            <h3 className="text-lg font-semibold text-gray-900 mb-2.5 font-mono group-hover:text-[#2e7eee] transition-colors tracking-tight">
              {command.name}
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed tracking-normal">
              {command.description}
            </p>
          </div>
          <div className="flex-shrink-0 text-[#2e7eee]/70 group-hover:text-[#2e7eee] transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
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
      </a>
    </article>
  );
}
