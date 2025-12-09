import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ThemeToggle } from '@/components/ThemeToggle';
import { CheckCircle, BarChart2, Users, UploadCloud } from 'lucide-react';
import { Toaster } from '@/components/ui/sonner';
export function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <ThemeToggle className="absolute top-4 right-4" />
      {/* Hero Section */}
      <section className="relative flex-grow flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-[#F38020]/10 via-transparent to-[#667EEA]/10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 animate-fade-in">
          <h1 className="text-5xl md:text-7xl font-bold font-display text-balance leading-tight">
            Split Expenses, <br /> Not Friendships.
          </h1>
          <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            Ledgerly is the modern, simple way to track shared expenses with friends, family, and roommates. No more awkward conversations about money.
          </p>
          <div className="mt-10 flex justify-center gap-4">
            <Link to="/dashboard">
              <Button size="lg" className="bg-[#F38020] hover:bg-[#E55A1B] text-white px-8 py-4 text-lg font-semibold transition-all duration-200 hover:-translate-y-0.5 shadow-lg hover:shadow-xl">
                Get Started
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="px-8 py-4 text-lg font-semibold">
              Learn More
            </Button>
          </div>
        </div>
      </section>
      {/* Features Section */}
      <section className="bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-16 md:py-24 lg:py-32">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold">Everything you need to stay balanced.</h2>
              <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
                From simple splits to detailed reports, we've got you covered.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <FeatureCard
                icon={<Users className="h-8 w-8 text-[#F38020]" />}
                title="Manage Groups"
                description="Create groups for any occasion - trips, apartments, or just for fun."
              />
              <FeatureCard
                icon={<CheckCircle className="h-8 w-8 text-[#667EEA]" />}
                title="Flexible Splitting"
                description="Split expenses equally, by percentage, shares, or exact amounts."
              />
              <FeatureCard
                icon={<UploadCloud className="h-8 w-8 text-[#6B7280]" />}
                title="Import from CSV"
                description="Easily import your existing expense history from a CSV file."
              />
              <FeatureCard
                icon={<BarChart2 className="h-8 w-8 text-[#F38020]" />}
                title="Insightful Reports"
                description="Visualize your spending with charts and detailed summaries."
              />
            </div>
          </div>
        </div>
      </section>
      <footer className="text-center py-6 text-muted-foreground/80">
        <p>Built with ❤️ at Cloudflare</p>
      </footer>
      <Toaster richColors />
    </div>
  );
}
interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}
function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <Card className="text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <CardHeader className="items-center">
        <div className="p-4 bg-muted rounded-full mb-4">
          {icon}
        </div>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}