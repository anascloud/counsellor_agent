import ProductForm from '@/components/products/ProductForm';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { route } from 'ziggy-js';

export default function Create() {
    return (
        <AppLayout breadcrumbs={[{ title: 'Create a New Product', href: '/products/create' }]}>
            <Head title="Create a New Product" />
            <div className="w-8/12 p-4">
                <ProductForm
                    initialData={{ name: '', price: 0, description: '' }}
                    action={route('products.store')}
                    method="post"
                    buttonText="Add Product"
                />
            </div>
        </AppLayout>
    );
}