

export type Pizza = {
    id: number;
    name: string;
    description: string;
    image: string;
    prices: {
      S: number;
      M: number;
      L: number;
    };
    defaultToppings: string[];
};
  
export type Topping = {
    id: number;
    name: string;
    price: number;
};

export type ItemType = 'pizza' | 'side' | 'drink';

export type Side = {
    id: number;
    name: string;
    price: number;
    image: string;
};

export type Drink = {
    id: number;
    name: string;
    price: number;
    image: string;
};
  
export type CartItem = {
    id: string; // Composite ID for uniqueness in cart
    name: string;
    price: number;
    quantity: number;
    image: string;
    type: ItemType;
    size?: 'S' | 'M' | 'L';
    toppings?: Topping[];
};

export type OrderItem = {
    id: string; // Can be composite cart ID
    name: string;
    quantity: number;
    price: number;
    details: string;
};

export type Order = {
    id: string;
    date: string;
    status: 'Pendente' | 'Em Preparo' | 'Saiu para Entrega' | 'Concluído' | 'Cancelado';
    deliveryMethod: 'Entrega' | 'Retirada na Loja';
    customer: {
      name: string;
      email: string;
      phone: string;
      address: {
        street: string;
        city: string;
        zip: string;
      };
    };
    items: OrderItem[];
    total: number;
    paymentMethod: string;
    paymentStatus: 'Pago' | 'Pendente' | 'Reembolsado';
    estimatedTime?: string;
  };

export type Slide = {
    id: number;
    image: string;
    title: string;
    description: string;
};
