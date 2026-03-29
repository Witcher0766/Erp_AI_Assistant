import StoreProvider from "../store/StoreProvider";

export default function RootLayout({ children }: any) {
  return (
    <html>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}