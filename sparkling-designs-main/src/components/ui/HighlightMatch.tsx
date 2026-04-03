import React from "react";

interface HighlightMatchProps {
  text: string;
  query: string;
}

export const HighlightMatch: React.FC<HighlightMatchProps> = ({ text, query }) => {
  if (!query) return <>{text}</>;

  // Escape special regex characters in the query
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escapedQuery})`, "gi");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, index) =>
        regex.test(part) ? (
          <span
            key={index}
            className="bg-[#D11C78]/20 text-[#D11C78] rounded-[2px] px-[2px] -mx-[2px]"
          >
            {part}
          </span>
        ) : (
          <span key={index}>{part}</span>
        )
      )}
    </>
  );
};
