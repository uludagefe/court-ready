import './globals.css';

export const metadata = {
  title: 'Court Ready — Antrenman',
  description: 'Üç haftalık kişisel atletik fitness ve tenis hazırlığı takibi.',
};
export const viewport = { themeColor: '#15221d', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return <html lang="tr"><body>{children}</body></html>;
}
