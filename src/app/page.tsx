"use client";

import dynamic from "next/dynamic";

const App = dynamic(() => import("@/components/App"), {
  ssr: false,
  loading: () => <div className="min-h-screen bg-bg-canvas" />,
});

export default function Page() {
  return <App />;
}
