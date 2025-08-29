
'use client';

import * as React from 'react';
import { CaretSortIcon, ChevronDownIcon, DotsHorizontalIcon } from '@radix-ui/react-icons';
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from '@/components/ui/alert-dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"
import { Badge } from '@/components/ui/badge';
import { Order } from '@/lib/types';
import { useOrders } from '@/hooks/use-orders';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Calendar as CalendarIcon, Search, ListFilter, ArrowLeft, X, Clock, Trash2 } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import Link from 'next/link';
import PredictDeliveryTimeDialog from '@/components/admin/predict-delivery-time-dialog';


const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Pendente':
        return 'destructive';
      case 'Em Preparo':
        return 'secondary';
      case 'Saiu para Entrega':
        return 'default';
      case 'Concluído':
        return 'outline';
      case 'Cancelado':
        return 'secondary';
      default:
        return 'default';
    }
};

const getPaymentStatusVariant = (status: string) => {
    switch (status) {
      case 'Pago':
        return 'default';
      case 'Pendente':
        return 'destructive';
      case 'Reembolsado':
        return 'secondary';
      default:
        return 'outline';
    }
};

const OrderDetailsModal = ({ order, isOpen, onOpenChange, onStatusChange, onPredictTime }: { order: Order | null, isOpen: boolean, onOpenChange: (open: boolean) => void, onStatusChange: (orderId: string, status: Order['status']) => void, onPredictTime: () => void }) => {
    const [currentStatus, setCurrentStatus] = React.useState<Order['status'] | ''>(order?.status || '');

    React.useEffect(() => {
        if(order) {
            setCurrentStatus(order.status);
        }
    }, [order]);

    if (!order) return null;

    const handleSave = () => {
        if (currentStatus) {
            onStatusChange(order.id, currentStatus as Order['status']);
        }
        onOpenChange(false);
    }
  
    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle>Detalhes do Pedido: {order.id}</DialogTitle>
            <DialogDescription>
              {format(new Date(order.date), "dd/MM/yyyy 'às' HH:mm")}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <h4 className="font-semibold mb-2">Cliente</h4>
                    <p>{order.customer.name}</p>
                    <p className="text-sm text-muted-foreground">{order.customer.email}</p>
                    <p className="text-sm text-muted-foreground">{order.customer.phone}</p>
                </div>
                <div>
                    <h4 className="font-semibold mb-2">Endereço de Entrega</h4>
                    <p>{order.customer.address.street}</p>
                    <p className="text-sm text-muted-foreground">{order.customer.address.city}, {order.customer.address.zip}</p>
                </div>
            </div>
             {order.estimatedTime && (
                <>
                <Separator />
                 <div>
                    <h4 className="font-semibold mb-2">Estimativa de Entrega</h4>
                    <p className="text-sm text-primary font-medium">{order.estimatedTime}</p>
                </div>
                </>
            )}
            <Separator />
            <div>
                <h4 className="font-semibold mb-2">Itens do Pedido</h4>
                {order.items.map(item => (
                    <div key={item.id} className="flex justify-between items-start mb-2">
                        <div>
                            <p>{item.name} ({item.quantity}x)</p>
                            <p className="text-sm text-muted-foreground">{item.details}</p>
                        </div>
                        <p className="font-medium">R${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                ))}
            </div>
            <Separator />
            <div className="flex justify-between items-center">
                <h4 className="font-semibold">Total do Pedido</h4>
                <p className="font-bold text-lg">R${order.total.toFixed(2)}</p>
            </div>
            <div className="flex justify-between items-center">
                <h4 className="font-semibold">Status do Pagamento</h4>
                <Badge variant={getPaymentStatusVariant(order.paymentStatus)}>
                    {order.paymentStatus}
                </Badge>
            </div>
            <Separator />
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">
                Atualizar Status
              </Label>
              <Select value={currentStatus} onValueChange={(value) => setCurrentStatus(value as Order['status'])}>
                  <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Selecione o status" />
                  </SelectTrigger>
                  <SelectContent>
                      <SelectItem value="Pendente">Pendente</SelectItem>
                      <SelectItem value="Em Preparo">Em Preparo</SelectItem>
                      <SelectItem value="Saiu para Entrega">Saiu para Entrega</SelectItem>
                      <SelectItem value="Concluído">Concluído</SelectItem>
                      <SelectItem value="Cancelado">Cancelado</SelectItem>
                  </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="sm:justify-between">
            <Button variant="secondary" onClick={() => { onOpenChange(false); onPredictTime(); }}>
                <Clock className="mr-2 h-4 w-4" />
                Estimar Entrega
            </Button>
            <div>
                <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
                <Button onClick={handleSave}>Salvar Alterações</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

export default function AdminOrdersPage() {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = React.useState('');
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [isDetailsModalOpen, setIsDetailsModalOpen] = React.useState(false);
  const [isPredictModalOpen, setIsPredictModalOpen] = React.useState(false);
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null);
  const { orders, loading: ordersLoading, updateOrderStatus, updateOrderEstimatedTime, deleteOrders } = useOrders();

  const [date, setDate] = React.useState<Date | undefined>(undefined);
  const statusOptions = ['Pendente', 'Em Preparo', 'Saiu para Entrega', 'Concluído', 'Cancelado'];


  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleStatusChange = (orderId: string, newStatus: Order['status']) => {
    updateOrderStatus(orderId, newStatus);
  }

  const handlePredictTimeSave = (time: string) => {
    if (selectedOrder) {
      updateOrderEstimatedTime(selectedOrder.id, time);
      // Close the prediction modal and refresh the details modal if it's open
      setIsPredictModalOpen(false);
      // Optional: re-open details modal to show new time
      // setIsDetailsModalOpen(true);
    }
  };

  const handleDeleteSelected = () => {
    const selectedIds = table.getFilteredSelectedRowModel().rows.map(row => row.original.id);
    deleteOrders(selectedIds);
    table.resetRowSelection();
  };


  const columns: ColumnDef<Order>[] = [
    {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Selecionar tudo"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Selecionar linha"
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
          accessorKey: 'id',
          header: 'Pedido',
          cell: ({ row }) => <div>{row.getValue('id')}</div>,
      },
    {
      id: 'customerName',
      accessorFn: row => row.customer.name,
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Cliente
            <CaretSortIcon className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => <div className="lowercase">{row.original.customer.name}</div>,
    },
    {
        accessorKey: 'date',
        header: 'Data',
        cell: ({ row }) => <div>{format(new Date(row.getValue('date')), "dd/MM/yyyy")}</div>,
        filterFn: (row, id, value) => {
            const rowDate = new Date(row.getValue(id));
            const filterDate = new Date(value);
            return isSameDay(rowDate, filterDate);
        }
    },
    {
        accessorKey: 'status',
        header: 'Status do Pedido',
        cell: ({ row }) => (
            <Badge variant={getStatusVariant(row.getValue('status'))}>{row.getValue('status')}</Badge>
        ),
        filterFn: (row, id, value) => {
            return value.length === 0 ? true : value.includes(row.getValue(id));
        }
    },
    {
        accessorKey: 'paymentStatus',
        header: 'Status do Pagamento',
        cell: ({ row }) => (
            <Badge variant={getPaymentStatusVariant(row.getValue('paymentStatus'))}>{row.getValue('paymentStatus')}</Badge>
        ),
    },
    {
      accessorKey: 'total',
      header: () => <div className="text-right">Total</div>,
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue('total'));
        const formatted = new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL',
        }).format(amount);
  
        return <div className="text-right font-medium">{formatted}</div>;
      },
    },
    {
      id: 'actions',
      enableHiding: false,
      cell: ({ row }) => {
        const order = row.original;
  
        return (
            <div className="text-right">
                <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => { setSelectedOrder(order); setIsDetailsModalOpen(true);}}>
                    <span className="sr-only">Abrir menu</span>
                    <DotsHorizontalIcon className="h-4 w-4" />
                </Button>
            </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data: orders,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      columnVisibility,
      rowSelection,
    },
  });

  useEffect(() => {
    if (date) {
        table.getColumn('date')?.setFilterValue(date);
    } else {
        table.getColumn('date')?.setFilterValue(undefined);
    }
  }, [date, table]);

  if (authLoading || ordersLoading || !user) {
    return null;
  }
  
  return (
    <div className="w-full p-4 md:p-8">
        <div className="mb-4">
            <Button asChild variant="outline" size="sm">
                <Link href="/admin/dashboard">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar ao Dashboard
                </Link>
            </Button>
        </div>
        <Card>
            <CardHeader>
                <CardTitle className="text-2xl font-headline">Gerenciamento de Pedidos</CardTitle>
                <CardDescription>Visualize, filtre e gerencie todos os pedidos dos seus clientes.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-between py-4">
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Buscar por ID ou cliente..."
                                value={globalFilter ?? ''}
                                onChange={(event) =>
                                    setGlobalFilter(event.target.value)
                                }
                                className="max-w-sm pl-9"
                            />
                        </div>
                        <Popover>
                            <PopoverTrigger asChild>
                            <Button
                                id="date"
                                variant={"outline"}
                                className="w-[280px] justify-start text-left font-normal"
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date ? format(date, "PPP", { locale: ptBR }) : <span>Selecione uma data</span>}
                            </Button>
                            </PopoverTrigger>
                             <PopoverContent className="w-auto p-0 flex items-center" align="start">
                                <Calendar
                                    mode="single"
                                    selected={date}
                                    onSelect={setDate}
                                    initialFocus
                                    locale={ptBR}
                                />
                                {date && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setDate(undefined)}
                                        className="mr-2"
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                )}
                            </PopoverContent>
                        </Popover>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="ml-auto">
                                    <ListFilter className="mr-2 h-4 w-4" />
                                     Filtrar Status
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Status</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuCheckboxItem
                                    checked={(table.getColumn('status')?.getFilterValue() as string[] ?? []).length === 0}
                                    onCheckedChange={() => table.getColumn('status')?.setFilterValue([])}
                                >
                                    Todos
                                </DropdownMenuCheckboxItem>
                                <DropdownMenuSeparator />
                                {statusOptions.map(status => (
                                    <DropdownMenuCheckboxItem
                                        key={status}
                                        checked={(table.getColumn('status')?.getFilterValue() as string[] ?? []).includes(status)}
                                        onCheckedChange={(checked) => {
                                            const currentStatusFilter = table.getColumn('status')?.getFilterValue() as string[] ?? [];
                                            if(checked) {
                                                table.getColumn('status')?.setFilterValue([...currentStatusFilter, status]);
                                            } else {
                                                table.getColumn('status')?.setFilterValue(currentStatusFilter.filter(s => s !== status));
                                            }
                                        }}
                                    >
                                        {status}
                                    </DropdownMenuCheckboxItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>

                    </div>
                    <div className="flex items-center gap-2">
                        {table.getFilteredSelectedRowModel().rows.length > 0 && (
                             <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="destructive">
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Excluir ({table.getFilteredSelectedRowModel().rows.length})
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                    <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Esta ação não pode ser desfeita. Isso irá excluir permanentemente os {table.getFilteredSelectedRowModel().rows.length} pedidos selecionados.
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDeleteSelected}>
                                        Sim, excluir pedidos
                                    </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        )}
                        <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="ml-auto">
                            Colunas <ChevronDownIcon className="ml-2 h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            {table
                            .getAllColumns()
                            .filter((column) => column.getCanHide())
                            .map((column) => {
                                return (
                                <DropdownMenuCheckboxItem
                                    key={column.id}
                                    className="capitalize"
                                    checked={column.getIsVisible()}
                                    onCheckedChange={(value) =>
                                    column.toggleVisibility(!!value)
                                    }
                                >
                                    {column.id === 'customerName' ? 'Cliente' : column.id === 'paymentStatus' ? 'Status Pagamento' : column.id === 'status' ? 'Status Pedido' : column.id}
                                </DropdownMenuCheckboxItem>
                                );
                            })}
                        </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
                <div className="rounded-md border">
                <Table>
                    <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => {
                            return (
                            <TableHead key={header.id}>
                                {header.isPlaceholder
                                ? null
                                : flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                    )}
                            </TableHead>
                            );
                        })}
                        </TableRow>
                    ))}
                    </TableHeader>
                    <TableBody>
                    {table.getRowModel().rows?.length ? (
                        table.getRowModel().rows.map((row) => (
                        <TableRow
                            key={row.id}
                            data-state={row.getIsSelected() && 'selected'}
                        >
                            {row.getVisibleCells().map((cell) => (
                            <TableCell key={cell.id}>
                                {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                                )}
                            </TableCell>
                            ))}
                        </TableRow>
                        ))
                    ) : (
                        <TableRow>
                        <TableCell
                            colSpan={columns.length}
                            className="h-24 text-center"
                        >
                            Nenhum resultado encontrado.
                        </TableCell>
                        </TableRow>
                    )}
                    </TableBody>
                </Table>
                </div>
                <div className="flex items-center justify-end space-x-2 py-4">
                    <div className="flex-1 text-sm text-muted-foreground">
                    {table.getFilteredSelectedRowModel().rows.length} de{' '}
                    {table.getFilteredRowModel().rows.length} linha(s) selecionada(s).
                    </div>
                    <div className="space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                    >
                        Anterior
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                    >
                        Próximo
                    </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
        <OrderDetailsModal 
            order={selectedOrder} 
            isOpen={isDetailsModalOpen} 
            onOpenChange={setIsDetailsModalOpen} 
            onStatusChange={handleStatusChange} 
            onPredictTime={() => setIsPredictModalOpen(true)}
        />
        <PredictDeliveryTimeDialog
            order={selectedOrder}
            isOpen={isPredictModalOpen}
            onOpenChange={setIsPredictModalOpen}
            onSave={handlePredictTimeSave}
        />
    </div>
  );
}

    
