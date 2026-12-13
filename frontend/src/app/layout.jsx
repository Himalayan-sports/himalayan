import '@/styles/global.css';
import { ClubProvider } from '@/context/ClubContext';
import { AuthProvider } from '@/context/AuthContext';

export const metadata = {
  title: 'Club',
  description: 'Welcome to our sports club',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ClubProvider>
          <AuthProvider>{children}</AuthProvider>
        </ClubProvider>
      </body>
    </html>
  );
}
