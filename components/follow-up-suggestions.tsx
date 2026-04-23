"use client";

interface FollowUpSuggestionsProps {
  suggestions: string[];
  disabled?: boolean;
  onSelect: (suggestion: string) => void;
}

export function FollowUpSuggestions({
  suggestions,
  disabled,
  onSelect
}: FollowUpSuggestionsProps) {
  return (
    <div className="ml-12 mt-2 max-w-[96%] rounded-[14px] bg-white/[0.03] px-3 py-3 sm:max-w-[84%]">
      <div className="mb-2 flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-rally-blue shadow-[0_0_10px_rgba(90,167,255,0.45)]" />
        <p className="text-xs font-medium text-rally-paper/46">推荐追问</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onSelect(suggestion)}
            disabled={disabled}
            className="rounded-full bg-white/[0.05] px-3.5 py-2 text-xs text-rally-paper/66 transition hover:bg-rally-blue/10 hover:shadow-[0_0_0_1px_rgba(90,167,255,0.24),0_10px_24px_rgba(90,167,255,0.08)] hover:text-rally-paper disabled:cursor-not-allowed disabled:opacity-45"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
