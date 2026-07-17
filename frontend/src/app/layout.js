import { CartProvider } from "../context/CartContext";
import "./globals.css";

export const metadata = {
  title: "Brockmore Gear | Minimalist EDC",
  description: "Engineered for creators, builders, and pioneers. Styled for the modern landscape.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
