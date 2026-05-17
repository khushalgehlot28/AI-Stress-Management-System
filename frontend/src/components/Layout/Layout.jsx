import React from "react";
import Header from "./Header";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--bg-soft)" }}>
      <Header />
      <main className="w-full p-6 sm:p-8" style={{ backgroundColor: "var(--bg-soft)" }}>
        {children}
      </main>
    </div>
  );
}
