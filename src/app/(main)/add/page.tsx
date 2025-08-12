"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function AddPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Add New Content</h1>
          <p className="text-muted-foreground">Create new content for your application</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>📝 Content Creator</CardTitle>
            <CardDescription>Choose what type of content you'd like to create</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              This page is ready for you to implement your content creation features.
              You can add forms, file uploads, or any other functionality you need.
            </p>
            
            <div className="space-y-2">
              <h3 className="font-medium">Available Features:</h3>
              <ul className="text-sm space-y-1 text-muted-foreground ml-4">
                <li>• Form components with validation</li>
                <li>• File upload capabilities</li>
                <li>• Rich text editing</li>
                <li>• Image and media handling</li>
              </ul>
            </div>

            <div className="flex gap-2 pt-4">
              <Button asChild>
                <Link href="/dashboard">Back to Dashboard</Link>
              </Button>
              <Button variant="outline" disabled>
                Save Draft
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
