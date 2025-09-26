export interface Product {
    id?: number;
    name: string;
    price: number;
    description: string;
}

export interface ProductFormProps {
    initialData: Product;
    action: string;
    method: 'post' | 'put';
    buttonText: string;
}