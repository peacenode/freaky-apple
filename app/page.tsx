import { BackgroundBranding } from "@/components/background-branding";
import { FloatingPlayground } from "@/components/floating-playground";

export default function Home() {
  return (
    <main className="fixed inset-0 overflow-hidden bg-background text-foreground">
      <BackgroundBranding />
      <FloatingPlayground />
    </main>
  );
}
