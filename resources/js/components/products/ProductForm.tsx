import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from '@inertiajs/react';
import React from 'react';
import { Product } from '@/types/products';
import { ProductFormProps } from '@/types/products';

export default function ProductForm({ initialData, action, method, buttonText }: ProductFormProps) {
    const { data, setData, post, put, processing, errors } = useForm<Product>(initialData);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (method === 'post') post(action);
        else if (method === 'put') put(action);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="gap-1.5">
                <Label htmlFor="product_name">Name</Label>
                <Input
                    placeholder="Product Name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    className={errors.name && 'border-red-200 bg-red-50'}
                />
                <span className="text-red-600">{errors.name && errors.name}</span>
            </div>

            <div className="gap-1.5">
                <Label htmlFor="product_price">Price</Label>
                <Input
                    placeholder="Price"
                    type="number"
                    value={data.price}
                    onChange={(e) => setData('price', Number(e.target.value))}
                />
            </div>

            <div className="gap-1.5">
                <Label htmlFor="product_description">Description</Label>
                <Textarea
                    placeholder="Description"
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                />
            </div>

            <Button disabled={processing} type="submit">
                {buttonText}
            </Button>
        </form>
    );
}