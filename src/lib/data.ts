import type { Pizza, Side, Drink, Order, Topping, Slide } from './types';

export const pizzas: Pizza[] = [
  {
    id: 1,
    name: 'Margherita Clássica',
    description: 'A clássica atemporal com molho de tomate rico, mussarela fresca e um toque de manjericão.',
    image: 'https://www.sabornamesa.com.br/media/k2/items/cache/ada34cd2101afafaba465aad112ee3c1_XL.jpg',
    prices: { S: 10.99, M: 13.99, L: 16.99 },
    defaultToppings: ['Mussarela', 'Manjericão'],
  },
  {
    id: 2,
    name: 'Paixão por Pepperoni',
    description: 'O sonho de um amante de pepperoni. Carregada com fatias de pepperoni premium e queijo extra.',
    image: 'https://picsum.photos/400/300?random=2',
    prices: { S: 12.99, M: 15.99, L: 18.99 },
    defaultToppings: ['Pepperoni', 'Queijo Extra'],
  },
  {
    id: 3,
    name: 'Suprema Vegetariana',
    description: 'Um jardim em uma pizza! Repleta de pimentões, cebolas, azeitonas, cogumelos e tomates.',
    image: 'https://picsum.photos/400/300?random=3',
    prices: { S: 11.99, M: 14.99, L: 17.99 },
    defaultToppings: ['Pimentão Verde', 'Cebola', 'Azeitonas Pretas', 'Cogumelos'],
  },
  {
    id: 4,
    name: 'Brisa Havaiana',
    description: 'Uma delícia doce e salgada com pedaços suculentos de abacaxi e presunto saboroso.',
    image: 'https://picsum.photos/400/300?random=4',
    prices: { S: 12.99, M: 15.99, L: 18.99 },
    defaultToppings: ['Abacaxi', 'Bacon'],
  },
  {
    id: 5,
    name: 'Mania de Carne',
    description: 'Para os carnívoros! Uma mistura farta de pepperoni, linguiça, bacon e presunto.',
    image: 'https://picsum.photos/400/300?random=5',
    prices: { S: 14.99, M: 17.99, L: 20.99 },
    defaultToppings: ['Pepperoni', 'Linguiça', 'Bacon'],
  },
  {
    id: 6,
    name: 'Frango com Churrasco',
    description: 'Molho barbecue picante, frango grelhado, cebola roxa e coentro para um sabor defumado.',
    image: 'https://picsum.photos/400/300?random=6',
    prices: { S: 13.99, M: 16.99, L: 19.99 },
    defaultToppings: ['Frango', 'Cebola'],
  },
];

export const toppings: Topping[] = [
    { id: 1, name: 'Pepperoni', price: 1.50 },
    { id: 2, name: 'Cogumelos', price: 1.50 },
    { id: 3, name: 'Cebola', price: 1.00 },
    { id: 4, name: 'Linguiça', price: 2.00 },
    { id: 5, name: 'Bacon', price: 2.00 },
    { id: 6, name: 'Queijo Extra', price: 2.50 },
    { id: 7, name: 'Azeitonas Pretas', price: 1.00 },
    { id: 8, name: 'Pimentão Verde', price: 1.00 },
    { id: 9, name: 'Abacaxi', price: 1.50 },
    { id: 10, name: 'Espinafre', price: 1.50 },
    { id: 11, name: 'Frango', price: 2.00 },
    { id: 12, name: 'Manjericão', price: 1.00 },
    { id: 13, name: 'Mussarela', price: 1.50 },
];


export const sides: Side[] = [
    { id: 1, name: 'Pão de Alho', price: 4.99, image: 'https://picsum.photos/400/300?random=7' },
    { id: 2, name: 'Palitos de Queijo', price: 6.99, image: 'https://picsum.photos/400/300?random=8' },
    { id: 3, name: 'Asas de Frango (6pcs)', price: 8.99, image: 'https://picsum.photos/400/300?random=9' },
    { id: 4, name: 'Salada da Casa', price: 5.99, image: 'https://picsum.photos/400/300?random=10' },
];

export const drinks: Drink[] = [
    { id: 1, name: 'Coca-Cola', price: 2.50, image: 'https://picsum.photos/400/300?random=11' },
    { id: 2, name: 'Pepsi', price: 2.50, image: 'https://picsum.photos/400/300?random=12' },
    { id: 3, name: 'Sprite', price: 2.50, image: 'https://picsum.photos/400/300?random=13' },
    { id: 4, name: 'Água Engarrafada', price: 1.99, image: 'https://picsum.photos/400/300?random=14' },
];

export const orders: Order[] = [
    {
      id: "PEDIDO-95432",
      date: "2024-07-28T14:48:00.000Z",
      status: "Concluído",
      customer: {
        name: "Carlos Andrade",
        email: "carlos.a@example.com",
        phone: "(11) 98765-4321",
        address: {
          street: "Rua das Flores, 123",
          city: "São Paulo",
          zip: "01501-000",
        },
      },
      items: [
        { id: "p1", name: "Paixão por Pepperoni", quantity: 1, price: 18.99, details: "Tamanho G" },
        { id: "s2", name: "Palitos de Queijo", quantity: 1, price: 6.99, details: "" },
        { id: "d1", name: "Coca-Cola", quantity: 2, price: 2.50, details: "2L" },
      ],
      total: 30.98,
      paymentMethod: "Cartão de Crédito",
      paymentStatus: "Pago",
    },
    {
      id: "PEDIDO-95431",
      date: "2024-07-28T12:30:00.000Z",
      status: "Pendente",
      customer: {
        name: "Juliana Lima",
        email: "juliana.l@example.com",
        phone: "(21) 99876-5432",
        address: {
          street: "Avenida Copacabana, 456",
          city: "Rio de Janeiro",
          zip: "22020-001",
        },
      },
      items: [
        { id: "p3", name: "Suprema Vegetariana", quantity: 1, price: 17.99, details: "Tamanho G, sem pimentão" },
      ],
      total: 17.99,
      paymentMethod: "Dinheiro",
      paymentStatus: "Pendente",
    },
    {
        id: "PEDIDO-95430",
        date: "2024-07-27T20:15:00.000Z",
        status: "Saiu para Entrega",
        customer: {
          name: "Fernando Costa",
          email: "fernando.c@example.com",
          phone: "(31) 98888-7777",
          address: {
            street: "Rua da Bahia, 789",
            city: "Belo Horizonte",
            zip: "30160-011",
          },
        },
        items: [
          { id: "p5", name: "Mania de Carne", quantity: 2, price: 20.99, details: "Tamanho G" },
        ],
        total: 41.98,
        paymentMethod: "Cartão de Débito",
        paymentStatus: "Pago",
      },
      {
        id: "PEDIDO-95429",
        date: "2024-07-27T18:05:00.000Z",
        status: "Em Preparo",
        customer: {
          name: "Lúcia Martins",
          email: "lucia.m@example.com",
          phone: "(51) 97777-6666",
          address: {
            street: "Avenida Ipiranga, 101",
            city: "Porto Alegre",
            zip: "90160-091",
          },
        },
        items: [
          { id: "p1", name: "Margherita Clássica", quantity: 1, price: 16.99, details: "Tamanho G" },
          { id: "s4", name: "Salada da Casa", quantity: 1, price: 5.99, details: "" },
        ],
        total: 22.98,
        paymentMethod: "Pix",
        paymentStatus: "Pago",
      },
      {
        id: "PEDIDO-95428",
        date: "2024-07-26T21:00:00.000Z",
        status: "Cancelado",
        customer: {
          name: "Ricardo Alves",
          email: "ricardo.a@example.com",
          phone: "(81) 96666-5555",
          address: {
            street: "Rua do Imperador, 212",
            city: "Recife",
            zip: "50010-240",
          },
        },
        items: [
          { id: "p4", name: "Brisa Havaiana", quantity: 1, price: 18.99, details: "Tamanho G" },
        ],
        total: 18.99,
        paymentMethod: "Cartão de Crédito",
        paymentStatus: "Reembolsado",
      },
  ];

export const slides: Slide[] = [
    {
        id: 1,
        image: 'https://picsum.photos/1600/900?random=1',
        title: 'Desejou? A Gente Fatiou.',
        description: 'Pizzas fresquinhas com os melhores ingredientes, entregues na sua porta. Sua próxima fatia favorita está a um clique de distância.',
    },
    {
        id: 2,
        image: 'https://picsum.photos/1600/900?random=2',
        title: 'Promoção de Terça!',
        description: 'Toda terça-feira, compre uma pizza grande e ganhe uma média de graça! Aproveite.',
    },
    {
        id: 3,
        image: 'https://picsum.photos/1600/900?random=3',
        title: 'Novos Sabores!',
        description: 'Experimente nossas novas pizzas especiais, criadas pelos nossos melhores chefs. Disponível por tempo limitado.',
    }
];
