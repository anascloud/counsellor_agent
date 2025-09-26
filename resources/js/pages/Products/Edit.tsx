import ProductForm from '@/components/products/ProductForm';
import AppLayout from '@/layouts/app-layout';
import { Product } from '@/types/products';
import { Head } from '@inertiajs/react';
import { route } from 'ziggy-js';

interface Props {
    product: Product;
}

export default function Edit({ product }: Props) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Edit Product', href: `/products/${product.id}/edit` }]}>
            <Head title="Edit Product" />
            <div className="w-8/12 p-4">
                <ProductForm
                    initialData={{
                        name: product.name,
                        price: product.price,
                        description: product.description,
                    }}
                    action={route('products.update', product.id)}
                    method="put"
                    buttonText="Update Product"
                />
            </div>
        </AppLayout>
    );
}