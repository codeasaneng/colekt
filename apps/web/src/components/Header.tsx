import { Bell, Search, User } from "lucide-react";
import { Button, Input } from "@colekt/ui";

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-surface/80 px-6 backdrop-blur-md">
      <div className="flex flex-1 items-center gap-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-text-tertiary" />
          <Input
            type="search"
            placeholder="Search cards, sets, or users..."
            className="w-full bg-background pl-9"
          />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full bg-background">
          <User className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
}
