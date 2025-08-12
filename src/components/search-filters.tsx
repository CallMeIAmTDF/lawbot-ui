import {useState, useEffect, useCallback, useMemo} from "react"
import { Search, Filter, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"

interface Props {
    categories: string[]
    onSearch: (params: SearchParams) => void
}

interface SearchParams {
    keyword: string
    categories: string[]
}

export default function SearchFilters({ categories, onSearch }: Props) {
    const [params, setParams] = useState<SearchParams>({
        keyword: "",
        categories: [],
    })
    const [isPopoverOpen, setIsPopoverOpen] = useState(false)

    const debouncedSearch = useMemo(() => {
        return debounce((params: SearchParams) => {
            onSearch(params)
        }, 500)
    }, [onSearch])

    useEffect(() => {
        debouncedSearch(params)
    }, [params.keyword, params.categories, debouncedSearch])

    const toggleCategory = (cat: string) => {
        setParams((prev) => ({
            ...prev,
            categories: prev.categories.includes(cat)
                ? prev.categories.filter((c) => c !== cat)
                : [...prev.categories, cat],
        }))
    }

    const clearFilters = () => {
        const reset = { ...params, categories: [] }
        setParams(reset)
        onSearch(reset)
    }

    const hasFilters = params.categories.length > 0

    return (
        <div className="w-full space-y-2">
            <div className="flex items-center space-x-2 w-full">
                {/* Search Input */}
                <div className="relative flex-grow">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Tìm kiếm văn bản pháp luật..."
                        className="w-full pl-8"
                        value={params.keyword}
                        onChange={(e) => setParams({ ...params, keyword: e.target.value })}
                    />
                </div>

                <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                    <PopoverTrigger asChild>
                        <Button variant={hasFilters ? "default" : "outline"} size="icon">
                            <Filter className="h-4 w-4" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-72">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h4 className="font-medium">Danh sách danh mục</h4>
                                {hasFilters && (
                                    <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 px-2">
                                        <X className="h-4 w-4 mr-1" /> Xóa
                                    </Button>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {categories.map((cat) => {
                                    const selected = params.categories.includes(cat)
                                    return (
                                        <Badge
                                            key={cat}
                                            variant={selected ? "default" : "outline"}
                                            className="cursor-pointer"
                                            onClick={() => toggleCategory(cat)}
                                        >
                                            {cat}
                                        </Badge>
                                    )
                                })}
                            </div>

                        </div>
                    </PopoverContent>
                </Popover>
            </div>

            {hasFilters && (
                <div className="flex flex-wrap gap-2 items-center">
                    <span className="text-sm text-muted-foreground">Active filters:</span>
                    {params.categories.map((cat) => (
                        <Badge key={cat} variant="secondary" className="flex items-center gap-1">
                            {cat}
                            <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => toggleCategory(cat)} />
                        </Badge>
                    ))}
                    <Button variant="ghost" size="sm" onClick={clearFilters} className="h-7 px-2">
                        Clear all
                    </Button>
                </div>
            )}
        </div>
    )
}

function debounce<T extends (...args: any[]) => void>(func: T, delay: number) {
    let timeout: NodeJS.Timeout
    return (...args: Parameters<T>) => {
        clearTimeout(timeout)
        timeout = setTimeout(() => func(...args), delay)
    }
}