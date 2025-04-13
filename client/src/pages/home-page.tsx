import { PublicHeader } from "@/components/ui/public-header";
import { PublicFooter } from "@/components/ui/public-footer";
import { PublicLanding } from "@/components/landing/public-landing";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicHeader />
      <main className="flex-grow">
        <PublicLanding />
      </main>
      <PublicFooter />
    </div>
  );
}
