import { Button } from "@/components/ui/button"

export default function App() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
      <div className="rounded-lg border border-input p-6 bg-card text-card-foreground shadow-md">
        <h1 className="text-2xl font-bold mb-4">TaskFlow</h1>
        <p className="mb-6 text-muted-foreground">
          Jira-inspired project management &mdash; frontend scaffolded with
          Vite, React, TypeScript, Tailwind CSS, and shadcn/ui.
        </p>
        <div className="flex items-center gap-2">
          <Button variant="default">Create Board</Button>
          <Button variant="outline">Start Sprint</Button>
        </div>
      </div>
    </div>
  )
}
