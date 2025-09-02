import { useState } from "react";
import { Link } from "wouter";
import { FeedTab } from "@/components/feed-tab";
import { ShowcaseTab } from "@/components/showcase-tab";
import { Github, Twitter, Linkedin, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [activeTab, setActiveTab] = useState<'feed' | 'showcase'>('feed');

  return (
    <div className="bg-background text-foreground min-h-screen">
      {/* Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <span className="text-primary-foreground font-semibold text-lg">J</span>
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-wider uppercase">JORDAN WILLIAMS</h1>
                <p className="text-sm text-accent font-creative">CREATIVE DEVELOPER</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/create">
                <Button 
                  variant="outline"
                  size="sm"
                  className="font-bold uppercase tracking-wide edgy-border"
                  data-testid="button-create"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  CREATE
                </Button>
              </Link>
              <button 
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-github"
              >
                <Github className="h-5 w-5" />
              </button>
              <button 
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-twitter"
              >
                <Twitter className="h-5 w-5" />
              </button>
              <button 
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-linkedin"
              >
                <Linkedin className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>
      {/* Tab Navigation */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="border-b border-border">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('feed')}
              className={`py-4 px-1 border-b-2 font-bold text-sm transition-colors uppercase tracking-wider ${
                activeTab === 'feed'
                  ? 'border-accent text-primary edgy-glow'
                  : 'border-transparent text-muted-foreground hover:text-primary'
              }`}
              data-testid="tab-feed"
            >
              FEED
            </button>
            <button
              onClick={() => setActiveTab('showcase')}
              className={`py-4 px-1 border-b-2 font-bold text-sm transition-colors uppercase tracking-wider ${
                activeTab === 'showcase'
                  ? 'border-accent text-primary edgy-glow'
                  : 'border-transparent text-muted-foreground hover:text-primary'
              }`}
              data-testid="tab-showcase"
            >
              SHOWCASE
            </button>
          </nav>
        </div>
      </div>
      {/* Tab Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'feed' && <FeedTab />}
        {activeTab === 'showcase' && <ShowcaseTab />}
      </main>
      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground text-sm">© 2023 Jordan Williams. All rights reserved.</p>
            <div className="flex items-center space-x-4">
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">
                Privacy
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">
                Terms
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
