import Link from "next/link"

const control = "btn btn--secondary btn--sm"

export function discoverPageItems(page: number, pageCount: number) {
  const wanted = new Set<number>([1, pageCount])
  for (let value = page - 2; value <= page + 2; value++) wanted.add(value)
  const pages = [...wanted].filter((value) => value >= 1 && value <= pageCount).sort((left, right) => left - right)
  const items: Array<number | "ellipsis"> = []
  for (const value of pages) {
    const previous = items[items.length - 1]
    if (typeof previous === "number" && value - previous > 1) items.push("ellipsis")
    items.push(value)
  }
  return items
}

export function DiscoverPagination({
  page,
  pageCount,
  hrefFor,
  className,
}: {
  page: number
  pageCount: number
  hrefFor: (page: number) => string
  className?: string
}) {
  if (pageCount <= 1) return null
  const items = discoverPageItems(page, pageCount)

  return (
    <nav aria-label="Pagination" className={`dj-pages ${className ?? ""}`}>
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={control}>
          Previous
        </Link>
      ) : (
        <span className={control} aria-disabled="true">
          Previous
        </span>
      )}
      {items.map((item, index) =>
        item === "ellipsis" ? (
          <span key={`ellipsis-${index}`} className="dj-pages__gap" aria-hidden="true">
            …
          </span>
        ) : (
          <Link
            key={item}
            href={hrefFor(item)}
            aria-current={item === page ? "page" : undefined}
            className={control}
          >
            {item.toLocaleString()}
          </Link>
        ),
      )}
      {page < pageCount ? (
        <Link href={hrefFor(page + 1)} className={control}>
          Next
        </Link>
      ) : (
        <span className={control} aria-disabled="true">
          Next
        </span>
      )}
    </nav>
  )
}
