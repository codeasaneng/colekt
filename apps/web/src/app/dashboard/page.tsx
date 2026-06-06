"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from "@colekt/ui";
import { formatPrice, useCollection } from "@colekt/shared";
import { TrendingUp, Package, Users, Plus } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

export default function DashboardPage() {
  const { cards, isLoading } = useCollection();

  const totalValue = useMemo(() => {
    if (!cards) return 0;
    return cards.reduce((total, uc) => total + (uc.cards?.average_price_cents || 0), 0);
  }, [cards]);

  const cardCount = cards?.length || 0;
  
  // Calculate unique sets owned
  const uniqueSets = useMemo(() => {
    if (!cards) return 0;
    const sets = new Set(cards.map(c => c.cards?.card_sets?.name).filter(Boolean));
    return sets.size;
  }, [cards]);

  if (isLoading) {
    return <div className="flex h-full items-center justify-center"><div className="text-text-secondary">Loading your dashboard...</div></div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-text-primary">Welcome back</h1>
          <p className="text-text-secondary">Here is what is happening with your collection today.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/collection">
            <Button variant="secondary" className="cursor-pointer">
              <Plus className="mr-2 h-4 w-4" />
              View Collection
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-surface to-surfaceHover border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-text-secondary flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Total Portfolio Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-text-primary">{formatPrice(totalValue)}</div>
            <p className="mt-2 text-xs text-status-success font-medium">
              +0.0% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-text-secondary flex items-center gap-2">
              <Package className="h-4 w-4 text-secondary" />
              Cards Owned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-text-primary">{cardCount}</div>
            <p className="mt-2 text-xs text-text-tertiary">
              Across {uniqueSets} different sets
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-text-secondary flex items-center gap-2">
              <Users className="h-4 w-4 text-accent" />
              Smart Matches
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-text-primary">0</div>
            <p className="mt-2 text-xs text-text-tertiary">
              Potential trades found today
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Recent Additions</CardTitle>
            <CardDescription>The latest cards added to your collection.</CardDescription>
          </CardHeader>
          <CardContent>
            {cards && cards.length > 0 ? (
              <div className="space-y-4">
                {cards.slice(0, 3).map((uc, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-lg border border-border bg-surface">
                    <img 
                      src={uc.cards?.image_url || `https://via.placeholder.com/60x84/8B5CF6/FFFFFF?text=${uc.cards?.name}`} 
                      className="w-12 h-16 object-cover rounded" 
                      alt={uc.cards?.name}
                    />
                    <div>
                      <p className="font-bold text-text-primary">{uc.cards?.name}</p>
                      <p className="text-sm text-text-secondary">{uc.cards?.card_sets?.name}</p>
                    </div>
                    <div className="ml-auto font-medium text-primary">
                      {formatPrice(uc.cards?.average_price_cents || 0)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border">
                <span className="text-text-tertiary">No recent additions</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Marketplace Activity</CardTitle>
            <CardDescription>Recent listings matching your wants.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border">
              <span className="text-text-tertiary">Check back later</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
