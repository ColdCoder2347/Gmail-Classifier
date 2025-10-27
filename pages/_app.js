// pages/_app.js
import { SessionProvider } from "next-auth/react";
import "../styles/globals.css";

export default function App({ Component, pageProps: { session, ...pageProps } }) {
  return (
    // Wrap the entire app with SessionProvider so useSession works anywhere
    <SessionProvider session={session}>
      <Component {...pageProps} />
    </SessionProvider>
  );
}
