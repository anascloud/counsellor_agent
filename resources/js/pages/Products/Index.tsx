import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Megaphone } from 'lucide-react';
import { route } from 'ziggy-js';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEffect } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Products', href: '/products' }];

interface Product {
    id: number;
    name: string;
    price: number;
    description: string;
}

interface Paginator<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
}

interface PageProps {
    flash: { message?: string };
    products: Paginator<Product>;
    filters: {
        search?: string;
        filters?: { name: string; value: string | null }[];
        sort?: { id: string; desc: boolean }[];
        per_page?: number;
    };
}

export default function Index() {
    const { products, flash, filters } = usePage<PageProps>().props;

    const { data, setData, get, processing, delete: destroy } = useForm({
        search: filters?.search || "",
        per_page: filters?.per_page || 10,
        sort: filters?.sort || [],
        filters: filters?.filters || [
            { name: "name", value: null },
            { name: "price", value: null },
            { name: "description", value: null },
        ],
    });

    // Auto-fetch server-side on any change
    useEffect(() => {
        const timeout = setTimeout(() => {
            get(route("products.index"), {
                preserveState: true,
                replace: true,
                data: {
                    search: data.search,
                    per_page: data.per_page,
                    filters: data.filters,
                    sort: data.sort,
                },
            });
        }, 400);

        return () => clearTimeout(timeout);
    }, [data.search, data.filters, data.per_page, data.sort]);

    const updateFilter = (name: string, value: string | null) => {
        setData("filters", data.filters.map(f =>
            f.name === name ? { ...f, value } : f
        ));
    };

    const clearFilters = () => {
        const cleared = [
            { name: "name", value: null },
            { name: "price", value: null },
            { name: "description", value: null },
        ];
        setData({ search: "", per_page: 10, sort: [], filters: cleared });
        get(route("products.index"), {
            preserveState: true,
            replace: true,
            data: { search: "", per_page: 10, sort: [], filters: cleared }
        });
    };

    const toggleSort = (column: string) => {
        const newSort = [...(data.sort || [])];
        const existing = newSort.find(s => s.id === column);

        if (existing) existing.desc = !existing.desc;
        else newSort.push({ id: column, desc: false });

        setData("sort", newSort);

        // Immediately fetch sorted data
        get(route("products.index"), {
            preserveState: true,
            replace: true,
            data: {
                search: data.search,
                per_page: data.per_page,
                filters: data.filters,
                sort: newSort,
            }
        });
    };

    const handleDelete = (id: number, name: string) => {
        if (confirm(`Do you want to delete product #${id} - ${name}?`)) {
            destroy(route("products.destroy", id));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />

            <div className="m-4 flex justify-between items-center">
                <Link href={route('products.create')}><Button>Create a Product</Button></Link>
                <Button variant="outline" onClick={clearFilters}>Clear Filters</Button>
            </div>

            {flash?.message && (
                <div className="m-4">
                    <Alert>
                        <Megaphone className="h-4 w-4" />
                        <AlertTitle>Notification!</AlertTitle>
                        <AlertDescription>{flash.message}</AlertDescription>
                    </Alert>
                </div>
            )}

            <div className="flex items-center gap-2 m-4">
                <Input
                    placeholder="Search all..."
                    value={data.search}
                    onChange={(e) => setData("search", e.target.value)}
                />
                <Select
                    value={String(data.per_page)}
                    onValueChange={(val) => setData("per_page", Number(val))}
                >
                    <SelectTrigger className="w-[120px]">
                        <SelectValue placeholder="Per Page" />
                    </SelectTrigger>
                    <SelectContent>
                        {[5, 10, 25, 50].map(n => (
                            <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {products.data.length > 0 ? (
                <div className="m-4">
                    <Table>
                        <TableCaption>Recent products</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead onClick={() => toggleSort("id")} className="cursor-pointer w-[100px]">ID</TableHead>
                                <TableHead onClick={() => toggleSort("name")} className="cursor-pointer">Name</TableHead>
                                <TableHead onClick={() => toggleSort("price")} className="cursor-pointer">Price</TableHead>
                                <TableHead onClick={() => toggleSort("description")} className="cursor-pointer">Description</TableHead>
                                <TableHead className="text-center">Action</TableHead>
                            </TableRow>

                            {/* Filters Row */}
                            <TableRow>
                                <TableCell />
                                <TableCell>
                                    <Input
                                        placeholder="Filter Name"
                                        value={data.filters.find(f => f.name === "name")?.value || ""}
                                        onChange={(e) => updateFilter("name", e.target.value || null)}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Input
                                        placeholder="Min Price"
                                        type="number"
                                        value={data.filters.find(f => f.name === "price")?.value || ""}
                                        onChange={(e) => updateFilter("price", e.target.value || null)}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Input
                                        placeholder="Filter Description"
                                        value={data.filters.find(f => f.name === "description")?.value || ""}
                                        onChange={(e) => updateFilter("description", e.target.value || null)}
                                    />
                                </TableCell>
                                <TableCell />
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {products.data.map(product => (
                                <TableRow key={product.id}>
                                    <TableCell className="font-medium">{product.id}</TableCell>
                                    <TableCell>{product.name}</TableCell>
                                    <TableCell>{product.price}</TableCell>
                                    <TableCell>{product.description}</TableCell>
                                    <TableCell className="text-center space-x-2">
                                        <Link href={route('products.edit', product.id)}>
                                            <Button className="bg-slate-600 hover:bg-slate-700">Edit</Button>
                                        </Link>
                                        <Button
                                            disabled={processing}
                                            onClick={() => handleDelete(product.id, product.name)}
                                            className="bg-red-500 hover:bg-red-700"
                                        >
                                            Delete
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    {/* Pagination */}
                    <div className="flex justify-center mt-4 space-x-2">
                        {products.links.map((link, i) => (
                            <Link
                                key={i}
                                href={link.url || "#"}
                                className={`px-3 py-1 rounded ${link.active ? "bg-slate-700 text-white" : "bg-slate-200"}`}
                                as="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    get(link.url || route("products.index"), {
                                        preserveState: true,
                                        data: {
                                            search: data.search,
                                            per_page: data.per_page,
                                            filters: data.filters,
                                            sort: data.sort,
                                        }
                                    });
                                }}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </div>
            ) : (
                <p className="m-4 text-gray-500">No products found.</p>
            )}
        </AppLayout>
    );
}