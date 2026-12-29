import type { ComponentProps } from "react"
import { Search, X } from "lucide-react"
import { cn } from "cn"
import { Input } from "@/components/input"
import { Button } from "@/components/button"

type SearchInputProps = ComponentProps<"input"> & {
  value: string
  onClear?: () => void
}

export function SearchInput({
  value,
  onChange,
  onClear,
  className,
  ...props
}: SearchInputProps) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={onChange}
        className="h-9 pl-9 pr-9"
        {...props}
      />
      {value && onClear ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="absolute right-1 top-1/2 -translate-y-1/2"
          onClick={onClear}
          aria-label="Clear search"
        >
          <X />
        </Button>
      ) : null}
    </div>
  )
}
