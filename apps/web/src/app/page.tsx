import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Badge, Input } from "@colekt/ui";

export default function Home() {
  return (
    <div className="min-h-screen bg-background p-8 font-sans">
      <main className="mx-auto max-w-5xl space-y-12">
        
        {/* Header Section */}
        <header className="space-y-4 text-center">
          <h1 className="font-display text-5xl font-bold tracking-tight text-text-primary">
            Colekt <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Design System</span>
          </h1>
          <p className="text-lg text-text-secondary">
            Premium Dark Mode Components Showcase
          </p>
        </header>

        {/* Buttons Section */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary border-b border-border pb-2">Buttons</h2>
          <div className="flex flex-wrap gap-4">
            <Button variant="default">Default Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost Style</Button>
            <Button variant="danger">Danger Zone</Button>
            <Button variant="default" isLoading>Loading...</Button>
          </div>
        </section>

        {/* Badges Section */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary border-b border-border pb-2">Badges</h2>
          <div className="flex flex-wrap gap-4">
            <Badge variant="default">New</Badge>
            <Badge variant="secondary">Draft</Badge>
            <Badge variant="outline">Optional</Badge>
            <Badge variant="success">Near Mint</Badge>
            <Badge variant="warning">Played</Badge>
            <Badge variant="error">Poor</Badge>
          </div>
        </section>

        {/* Inputs & Cards Section */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary border-b border-border pb-2">Forms & Cards</h2>
          <div className="grid gap-6 md:grid-cols-2">
            
            {/* Example Card 1 */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Add New Card</CardTitle>
                  <Badge variant="success">AI Scanner Active</Badge>
                </div>
                <CardDescription>Scan or manually enter details to add to your collection.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-text-primary">Card Name</label>
                  <Input placeholder="e.g. Charizard Base Set" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-text-primary">Condition</label>
                  <Input placeholder="Near Mint" />
                </div>
              </CardContent>
              <CardFooter className="justify-end space-x-2">
                <Button variant="ghost">Cancel</Button>
                <Button variant="default">Save to Collection</Button>
              </CardFooter>
            </Card>

            {/* Example Card 2 */}
            <Card className="bg-gradient-to-br from-surface to-surfaceHover border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-primary">⚡</span> 
                  Portfolio Value
                </CardTitle>
                <CardDescription>Your current collection statistics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-text-primary">€4,820.50</div>
                <div className="mt-2 text-sm text-status-success font-medium flex items-center">
                  +12.5% (€540.20) from last month
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="secondary" className="w-full">View Detailed Analytics</Button>
              </CardFooter>
            </Card>

          </div>
        </section>

      </main>
    </div>
  );
}
