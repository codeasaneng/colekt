import { Button, Card, CardContent } from "@colekt/ui";
import { Camera, Upload, CheckCircle2 } from "lucide-react";

export default function ScanPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-display font-bold text-text-primary">AI Card Scanner</h1>
        <p className="mt-2 text-text-secondary">Instantly identify cards, sets, and conditions.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="flex flex-col items-center justify-center p-8 text-center border-dashed border-2 hover:border-primary/50 transition-colors cursor-pointer">
          <Camera className="mb-4 h-12 w-12 text-text-tertiary" />
          <h3 className="text-lg font-semibold text-text-primary">Use Camera</h3>
          <p className="mt-1 text-sm text-text-secondary">Scan cards directly using your device camera.</p>
          <Button className="mt-6">Open Camera</Button>
        </Card>

        <Card className="flex flex-col items-center justify-center p-8 text-center border-dashed border-2 hover:border-primary/50 transition-colors cursor-pointer">
          <Upload className="mb-4 h-12 w-12 text-text-tertiary" />
          <h3 className="text-lg font-semibold text-text-primary">Upload Photo</h3>
          <p className="mt-1 text-sm text-text-secondary">Upload an existing photo from your gallery.</p>
          <Button variant="secondary" className="mt-6">Choose File</Button>
        </Card>
      </div>

      <div className="mt-12">
        <h2 className="text-xl font-semibold text-text-primary mb-4">How it works</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="flex flex-col items-center text-center p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 text-primary mb-3">1</div>
            <h4 className="font-medium text-text-primary">Take a clear photo</h4>
            <p className="text-sm text-text-secondary mt-1">Ensure good lighting and avoid glare on holographic cards.</p>
          </div>
          <div className="flex flex-col items-center text-center p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 text-primary mb-3">2</div>
            <h4 className="font-medium text-text-primary">AI Processing</h4>
            <p className="text-sm text-text-secondary mt-1">Our AI identifies the card, set, rarity, and estimated condition.</p>
          </div>
          <div className="flex flex-col items-center text-center p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-status-success/20 text-status-success mb-3">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h4 className="font-medium text-text-primary">Add to Collection</h4>
            <p className="text-sm text-text-secondary mt-1">Review the details and add it directly to your portfolio.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
