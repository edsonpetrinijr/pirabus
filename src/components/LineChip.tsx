interface LineChipProps {
  lineNumber: string;
  size?: "sm" | "md" | "lg";
}

export function LineChip({ lineNumber, size = "md" }: LineChipProps) {
  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-11 h-11 text-sm",
    lg: "w-14 h-14 text-base",
  };

  return (
    <div
      className={`${sizeClasses[size]} flex items-center justify-center rounded-md bg-[#3b82f6]/20 text-[#60a5fa] font-mono font-semibold flex-shrink-0 text-center leading-tight`}
    >
      {lineNumber}
    </div>
  );
}
