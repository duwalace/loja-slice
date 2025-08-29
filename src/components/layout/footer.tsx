import Link from 'next/link';
import { Twitter, Facebook, Instagram } from 'lucide-react';

const PizzaSliceIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C9.24 2 7 4.24 7 7c0 1.48.61 2.82 1.59 3.75L12 22l3.41-11.25C16.39 9.82 17 8.48 17 7c0-2.76-2.24-5-5-5zM9 8c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm3 3c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm0-4c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/>
    </svg>
  );
  
export default function Footer() {
  return (
    <footer className="bg-muted/40">
      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="mb-6 md:mb-0">
             <Link href="/" className="flex items-center space-x-2 text-primary">
                <PizzaSliceIcon className="h-8 w-8" />
                <span className="self-center text-2xl font-semibold whitespace-nowrap font-headline">Slice</span>
            </Link>
            <p className="mt-2 text-sm text-muted-foreground">Pizza deliciosa, entregue rapidamente na sua porta.</p>
          </div>
          <div>
            <h2 className="mb-4 text-sm font-semibold text-foreground uppercase">Navegação</h2>
            <ul className="text-muted-foreground">
              <li className="mb-2">
                <Link href="#menu" className="hover:underline">Cardápio</Link>
              </li>
              <li className="mb-2">
                <Link href="#how-it-works" className="hover:underline">Como Funciona</Link>
              </li>
              <li>
                <Link href="#testimonials" className="hover:underline">Avaliações</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="mb-4 text-sm font-semibold text-foreground uppercase">Legal</h2>
            <ul className="text-muted-foreground">
              <li className="mb-2">
                <Link href="#" className="hover:underline">Política de Privacidade</Link>
              </li>
              <li>
                <Link href="#" className="hover:underline">Termos e Condições</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="mb-4 text-sm font-semibold text-foreground uppercase">Siga-nos</h2>
            <div className="flex space-x-4">
              <Link href="#" className="text-muted-foreground hover:text-primary">
                <Facebook className="h-6 w-6" />
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary">
                <Instagram className="h-6 w-6" />
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary">
                <Twitter className="h-6 w-6" />
              </Link>
            </div>
          </div>
        </div>
        <hr className="my-6 border-border sm:mx-auto lg:my-8" />
        <div className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Slice™. Todos os Direitos Reservados.
        </div>
      </div>
    </footer>
  );
}
