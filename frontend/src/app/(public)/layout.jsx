import ClubNavbar from '@/components/layout/ClubNavbar';
import ClubFooter from '@/components/layout/ClubFooter';
import ClubMobileBottomNav from '@/components/layout/ClubMobileBottomNav';

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <ClubNavbar />
      <main className="flex-1 pb-16 md:pb-0">{children}</main>
      <ClubFooter />
      <ClubMobileBottomNav />
    </div>
  );
}
