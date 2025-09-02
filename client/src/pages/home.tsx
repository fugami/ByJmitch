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

      {/* Tab Navigation */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="border-b border-border">
          <div className="flex items-center justify-between mb-4">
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
            <div className="flex gap-3">
              <Link href="/admin">
                <Button 
                  variant="outline"
                  size="sm"
                  className="font-bold uppercase tracking-wide edgy-border"
                  data-testid="button-admin"
                >
                  ADMIN
                </Button>
              </Link>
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
            </div>
          </div>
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
            <p className="text-muted-foreground text-sm">© 2025 Jordan Mitchell. All rights reserved.</p>
            <div className="flex items-center space-x-4">
              <a href="https://instagram.com/byjmitch" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors text-sm">
                Instagram
              </a>
              <a href="https://x.com/byjmitch" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors text-sm">
                X
              </a>
              <a href="https://linkedin.com/in/byjmitch" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors text-sm">
                LinkedIn
              </a>
              <a href="https://byjmitch.substack.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors text-sm">
                Substack
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
