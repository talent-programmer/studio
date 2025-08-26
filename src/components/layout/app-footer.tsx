import Link from 'next/link';
import { Separator } from '../ui/separator';

export function AppFooter() {
  return (
    <footer className="p-4 sm:p-6 lg:p-8 pt-0">
      <Separator className="mb-4" />
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Faith Unite. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <Link href="/terms" className="hover:text-primary">
            Terms of Use
          </Link>
          <Link href="/privacy-policy" className="hover:text-primary">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
