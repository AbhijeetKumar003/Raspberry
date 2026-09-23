interface SkeletonProps {
  count?: number;
  className?: string;
}

export function Skeleton({ count = 1, className = 'skeleton-block' }: SkeletonProps) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={className} style={{ animationDelay: `${i * 0.08}s` }} />
      ))}
    </>
  );
}
