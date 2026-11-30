import { Card, Skeleton } from "@/components/ui";

export function EstadisticasSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-live="polite">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, indice) => (
          <Card key={indice} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex w-full flex-col gap-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-16" />
              </div>
              <Skeleton className="size-10 shrink-0 rounded-lg" />
            </div>
            <Skeleton className="mt-4 h-3 w-40" />
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {Array.from({ length: 4 }, (_, indice) => (
          <Card key={indice} className="flex flex-col p-5">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-2 h-3 w-56" />
            <div className="mt-5 flex flex-col gap-3">
              {Array.from({ length: 5 }, (_, fila) => (
                <Skeleton key={fila} className="h-8 w-full" />
              ))}
            </div>
            <Skeleton className="mt-5 h-9 w-full" />
          </Card>
        ))}
      </div>
    </div>
  );
}
