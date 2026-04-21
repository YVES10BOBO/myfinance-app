"use client"

interface PaginationProps {
  page: number
  totalPages: number
  onPage: (p: number) => void
}

export default function Pagination({ page, totalPages, onPage }: PaginationProps) {
  return (
    <div className="flex items-center justify-between mt-6">
      <button
        onClick={() => onPage(page - 1)}
        disabled={page === 1}
        className="flex items-center gap-1 px-4 py-2 border border-[#98908B] rounded-lg text-sm disabled:opacity-40 hover:bg-[#F2CDAC]/30 transition-colors"
      >
        ◄ Prew
      </button>
      <div className="flex gap-1">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => onPage(p)}
            className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
              p === page ? "bg-[#201F24] text-white" : "hover:bg-[#F2CDAC]/30 text-[#696868]"
            }`}
          >
            {p}
          </button>
        ))}
      </div>
      <button
        onClick={() => onPage(page + 1)}
        disabled={page === totalPages}
        className="flex items-center gap-1 px-4 py-2 border border-[#98908B] rounded-lg text-sm disabled:opacity-40 hover:bg-[#F2CDAC]/30 transition-colors"
      >
        Next ►
      </button>
    </div>
  )
}
